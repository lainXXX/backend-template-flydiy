import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {AssignRow, AssignRowDetail, ConnectorLogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

/**
 * 消息通知组件生成代码
 */
export class MessageLogicNode extends LogicNode<ConnectorLogicNodeData> {
    /**
     * 覆写生成代码方法
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        // 获取模型及接口方法签名、返回值数据，生成调用模型方法的代码
        const modelMethodName = this.data.methodName;
        if (!modelMethodName) {
            throw new Error('未设置调用消息通知的接口方法！');
        }

        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
        // strCode = `// ${this.data.label}: 生成的代码-->`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        const isIterator = LogicManagerUtil.isIterable(this.data.rows);
        if (isIterator) {
            // 根据入参映射，生成调用方法所需的所有参数的定义及其赋值：VarType varName = assignValue
            const actionInParams = []; // 所有的入参参数列表
            const executeParams = []; // 需要赋值的入参参数（对象或对象列表）
            for (const inputParam of this.data.rows) {
                if (!inputParam.varIsArray && !inputParam.varIsObject) {
                    // 不生成入参映射代码，直接赋值
                    const assignParam = LogicGenerateUtil.getAssignDetail(this.logicType, inputParam, logicData, undefined, 0);
                    let assignValue = LogicGenerateUtil.getAssignValue(inputParam, logicData);
                    if (assignParam.mainAssignParam) {
                        const assignVarRawName = LogicGenerateUtil.getVarRawName(assignParam.assignRawName);
                        assignValue = `${assignParam.mainAssignName}.get${assignVarRawName}()`;
                    }

                    actionInParams.push(assignValue);
                } else {
                    // 对对象、列表、列表对象的赋值处理
                    let varName = LogicGenerateUtil.getVarNameById(inputParam.varType, inputParam.varFieldId, logicData);
                    if (inputParam.varIsArray) {
                        varName = `${varName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
                    }
                    actionInParams.push(varName);

                    // 需要赋值的参数
                    executeParams.push(inputParam);
                }
            }

            // 入参对象的赋值
            LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, executeParams, logicData, undefined, 2, undefined, undefined, 0);

            // 调用方法
            const modelServiceName = LogicManagerUtil.toLowerFirstCase(`connectorService`);

            // 调用函数的入参变量，例如：pageIndex, pageSize, query
            const inputAssignName = actionInParams.join(', ');

            // 根据设置的返回值变量，生成相应的方法调用代码
            const returnVariable = logicData.variables.find(m => m.id === this.data.returnVarId);
            if (returnVariable) {
                let returnRealType = LogicGenerateUtil.getParamDataType(this.logicType, 'VARIABLE', returnVariable, logicData, undefined);
                let returnVarName = LogicManagerUtil.getVarNameByParam('VARIABLE', returnVariable);
                // 解决根据不分页查询（list、findByIds）后端返回值类型不匹配问题
                const isArrayList = LogicGenerateUtil.DEFAULT_RETURN_TYPE.includes(logicData.apiType);
                if (isArrayList) {
                    // 如果为分页查询，为分页的包装类
                    returnRealType = `List<${returnRealType}>`;
                    returnVarName = `${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
                }

                // 有返回值：List<DepartmentPO> departmentPO = departmentService.pageList(pageIndex, pageSize, query);
                strCode = (`${returnRealType} ${returnVarName} = ${modelServiceName}.${modelMethodName}(${inputAssignName});`);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
            } else {
                // 无返回值：departmentService.pageList(pageIndex, pageSize, query);
                strCode = (`${modelServiceName}.${modelMethodName}(${inputAssignName});`);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
            }
        }

        // 执行下一个节点
        let nextNodeCode = '';
        if (this.nextLogicNode) {
            nextNodeCode = await this.nextLogicNode.generateCode(logicData);
            LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
        }
        return ownCode.toString();
    }
}
