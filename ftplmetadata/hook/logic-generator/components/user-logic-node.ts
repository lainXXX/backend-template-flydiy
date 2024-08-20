import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {AssignRow, AssignRowDetail, UserNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';
import {MD} from "@flydiy/sandbox";
import {LogicSystemVO} from "../logic-vo";

/**
 * 调组用户操作Api接口的生成代码
 */
export class UserLogicNode extends LogicNode<UserNodeData> {
    /**
     * 调组用户操作Api接口的生成代码
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        // const getRefLogic = await this.logicManager.getSystemLogic(this.data.refFunId);
        const getRefLogic: LogicSystemVO = MD.sysFunctions.find(m => m.logicId == this.data.refFunId);
        const isIterator = LogicManagerUtil.isIterable(this.data.rows);
        if (isIterator) {
            // 根据入参映射，生成调用方法所需的所有参数的定义及其赋值：VarType varName = assignValue
            const actionInParams = []; // 所有的入参参数列表
            const executeParams = []; // 需要赋值的入参参数（对象或对象列表）
            for (const inputParam of this.data.rows) {
                if (!inputParam.varIsObject) {
                    // 不生成入参映射代码，直接赋值
                    const assignParam = LogicGenerateUtil.getAssignDetail(this.logicType, inputParam, logicData, undefined, 0);
                    let assignValue = `${assignParam.assignName}`;
                    assignValue = assignParam.varIsArray ? assignValue + LogicGenerateUtil.PARAM_LIST_SUFFIX : assignValue;
                    if (assignParam.mainAssignParam) {
                        const assignVarRawName = LogicGenerateUtil.getVarRawName(assignParam.assignRawName);
                        assignValue = `${assignParam.mainAssignName}.get${assignVarRawName}()`;
                    }
                    if (assignParam.assignType === 'Static') {
                        actionInParams.push(assignParam.staticValue);
                    } else {
                        actionInParams.push(assignValue);
                    }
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
            LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, executeParams, logicData, undefined, 2, undefined, 'USER', 0);

            // 调用方法
            const upperMethodName = LogicManagerUtil.toUpperFirstCase(`${getRefLogic.name}`);
            const lowerMethodName = LogicManagerUtil.toLowerFirstCase(`${getRefLogic.name}`);
            const modelServiceName = `remoteUserApiService`;
            const inputAssignName = actionInParams.join(', ');

            // 根据设置的返回值变量，生成相应的方法调用代码
            const returnVariable = logicData.variables.find(m => m.id === this.data.returnVarId);
            if (returnVariable) {
                let returnRealType = returnVariable.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT
                    ? LogicGenerateUtil.getVarRawName(returnVariable.name)
                    : LogicGenerateUtil.getParamDataType(this.logicType, 'OUTPUT', returnVariable, logicData, undefined);
                let returnVarName = LogicGenerateUtil.getVarNameById('VARIABLE', returnVariable.id, logicData);
                // 解决根据不分页查询（list、findByIds）后端返回值类型不匹配问题
                const isArrayList = returnVariable.isArray;
                if (isArrayList) {
                    // 如果为分页查询，为分页的包装类
                    returnRealType = `List<${returnRealType}>`;
                    returnVarName = `${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
                }

                // 有返回值：List<DepartmentPO> departmentPO = departmentService.pageList(pageIndex, pageSize, query);
                strCode = (`${returnRealType} ${returnVarName} = ${modelServiceName}.${lowerMethodName}(${inputAssignName});`);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
            } else {
                // 无返回值：departmentService.pageList(pageIndex, pageSize, query);
                strCode = (`${modelServiceName}.${lowerMethodName}(${inputAssignName});`);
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
