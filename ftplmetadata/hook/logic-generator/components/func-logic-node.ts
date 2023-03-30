import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {LogicParamBase, LogicVariableVO} from '../logic-vo';
import {FuncNodeData, AssignRow, AssignRowDetail, LogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

export class FuncLogicNode extends LogicNode<FuncNodeData> {
    /**
     * 调用逻辑组件生成代码
     *    实例代码：
     *    List<TestVO> logicFindById(String id) {
     *      TestVO vo = new TestVO();
     *      TestPO varPO = model.findById(id);
     *      vo.setId(varPO.getId());
     *      vo.setName(varPO.getName());
     *      result vo;
     *    }
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        //const getRefLogic = await this.logicManager.getLogic(this.data.refFunId);
        const getRefLogic = logicData.logics.find(m => m.id === this.data.refFunId);
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = `// ${this.data.label}: 生成的代码-->`;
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
                    let assignValue = `${assignParam.assignName}`;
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
            logicData.code = getRefLogic.code;
            logicData.className = getRefLogic.className;
            if (getRefLogic.apiType != null) {
                logicData.apiType = getRefLogic.apiType;
            }
            // 入参对象的赋值
            LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, executeParams, logicData, undefined, 2, '', undefined);
            // 调用方法
            let modelServiceName = LogicManagerUtil.toLowerFirstCase(`${getRefLogic.className}Service`);
            const upperModelCode = LogicManagerUtil.toLowerFirstCase(`${getRefLogic.className}`);
            if (this.data.refObjType === 'ENTITY') {
                modelServiceName = `${upperModelCode}LogicService`;
            } else if (this.data.refObjType === 'DTO') {
                modelServiceName = `${upperModelCode}MasterService`;
            }
            const inputAssignName = actionInParams.join(', ');

            // 根据设置的返回值变量，生成相应的方法调用代码
            const returnVariable = logicData.variables.find(m => m.id === this.data.returnVarId);
            if (returnVariable) {
                let returnRealType = LogicGenerateUtil.getParamDataType(this.logicType, 'OUTPUT', returnVariable, logicData, undefined);
                let returnVarName = LogicGenerateUtil.getVarNameById('VARIABLE', returnVariable.id, logicData);
                const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
                // 高级查询
                const isAdvance = LogicGenerateUtil.DEFAULT_ADVANCE.includes(logicData.apiType);
                // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>
                if (isPaginatedApi) {
                    // 如果为分页查询，为分页的包装类
                    if (this.data.refObjType === 'ENTITY') {
                        if (isAdvance) {
                            returnRealType = `PageData<${returnRealType.replace('AdvancePageList', '')}>`;
                        } else {
                            returnRealType = `PageData<${returnRealType.replace('PageList', '')}>`;
                        }
                    } else {
                        returnRealType = `PageData<${returnRealType}>`;
                    }
                }
                // 解决根据不分页查询（list、findByIds）后端返回值类型不匹配问题
                const isArrayList = logicData.apiType === 'FINDALL' || logicData.apiType === 'BATCH_FINDONE' || logicData.apiType === 'BATCH_CREATE' || logicData.apiType === 'EXPORT';
                if (isArrayList) {
                    // 如果为分页查询，为分页的包装类
                    returnRealType = `List<${returnRealType}>`;
                    returnVarName = `${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
                }
                // 解决根据条件查询数量（listCount、deleteByParam）后端返回值类型不匹配问题
                const isLisCount = logicData.apiType === 'COUNT_SEARCH' || logicData.apiType === 'DELETE_BY_PARAM';
                if (isLisCount) {
                    returnRealType = `Long`;
                }

                // 有返回值：List<DepartmentPO> departmentPO = departmentService.pageList(pageIndex, pageSize, query);
                strCode = (`${returnRealType} ${returnVarName} = ${modelServiceName}.${getRefLogic.code}(${inputAssignName});`);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
            } else {
                // 无返回值：departmentService.pageList(pageIndex, pageSize, query);
                strCode = (`${modelServiceName}.${getRefLogic.code}(${inputAssignName});`);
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
