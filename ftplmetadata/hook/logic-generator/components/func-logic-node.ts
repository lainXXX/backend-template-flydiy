import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {AssignRow, AssignRowDetail, FuncNodeData, LogicGetByIdVO} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';
import {MD, util} from "@flydiy/sandbox";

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
export class FuncLogicNode extends LogicNode<FuncNodeData> {
    /**
     * 覆写生成代码方法
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        // const getRefLogic = await this.logicManager.getLogic(this.data.refFunId);
        const getRefLogic: LogicGetByIdVO = MD.logicInfos.find(m => m.logicId == this.data.refFunId);
        let isSwaggerPageData = false;
        // 逻辑节点缓存存储数据
        logicData.logicDataByNodeId.set(this.data.id, getRefLogic);
        // 逻辑调用连接器
        if (getRefLogic.subType === 'CONNECTOR') {
            logicData.isConnectorLogic = true;
            logicData.connectorApiType = getRefLogic.apiType;
            logicData.connectorNodeMethodName = getRefLogic.code;
        }
        // 替换要处理的逻辑数据
        const logicApiType = getRefLogic.apiType + '';
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
        // strCode = `// ${this.data.label}: 生成的代码-->`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
        const isIterator = LogicManagerUtil.isIterable(this.data.rows);
        const isSwagger = getRefLogic.subType === 'SWAGGER' || getRefLogic.subType === 'APPLICATION';
        if (isIterator) {
            // 根据入参映射，生成调用方法所需的所有参数的定义及其赋值：VarType varName = assignValue
            const actionInParams = []; // 所有的入参参数列表
            const executeParams = []; // 需要赋值的入参参数（对象或对象列表）
            const query = new StringBuilder(' + "?');
            const path = new StringBuilder();
            for (const i in this.data.rows) {
                const requestType = getRefLogic.inputParams[i].requestType;
                if (isSwagger && requestType === 'QUERY') {
                    const requestSubtype = getRefLogic.inputParams[i].requestSubtype;
                    if (getRefLogic.inputParams[i].name === 'pageSize' && requestSubtype === 'QUERY_STRING') {
                        isSwaggerPageData = true;
                    }
                    const rowDetail: AssignRowDetail = LogicGenerateUtil.getAssignDetail('BACKEND', this.data.rows[i], logicData, undefined, 1);
                    const k = LogicManagerUtil.toLowerFirstCase(rowDetail.varRawName);
                    let val = LogicGenerateUtil.getAssignLogicTypeCode(rowDetail);
                    if (requestSubtype === 'QUERY_STRING' && val) {
                        if (query.length > 1) {
                            query.append(` + "&`);
                        }
                        query.append(`${k}=" + ${val}`);
                    } else if (requestSubtype === 'PATH') {
                        // 如果数据为空将就行占位
                        if (!val) {
                            val = '""';
                        }
                        path.append(` + "/" + ${val}`);
                    }
                } else {
                    if (!this.data.rows[i].varIsArray && !this.data.rows[i].varIsObject) {
                        // 不生成入参映射代码，直接赋值
                        const assignParam = LogicGenerateUtil.getAssignDetail(this.logicType, this.data.rows[i], logicData, undefined, 0);
                        let assignValue = `${assignParam.assignName}`;
                        // 赋值是否有主对象
                        if (assignParam.mainAssignParam) {
                            const assignVarRawName = LogicGenerateUtil.getVarRawName(assignParam.assignRawName);
                            assignValue = `${assignParam.mainAssignName}.get${assignVarRawName}()`;
                        }
                        // 赋值是否是静态值
                        if (assignParam.assignType === 'Static') {
                            const staticValue = assignParam.assignValue;
                            // 因为类型做了处理，静态值为11L会认为是字符串 自动加"" , 此处根据Long类型做特殊处理
                            if (assignParam.varRealType === 'Long') {
                                actionInParams.push(staticValue + 'L');
                            } else {
                                actionInParams.push(staticValue);
                            }
                        } else {
                            actionInParams.push(assignValue);
                        }
                    } else {
                        // 对对象、列表、列表对象的赋值处理
                        let varName = LogicGenerateUtil.getVarNameById(this.data.rows[i].varType, this.data.rows[i].varFieldId, logicData);
                        if (this.data.rows[i].varIsArray) {
                            varName = `${varName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
                        }
                        actionInParams.push(varName);

                        // 需要赋值的参数
                        executeParams.push(this.data.rows[i]);
                    }
                }
            }

            /* logicData.code = getRefLogic.code;
            logicData.className = getRefLogic.className;
            if (getRefLogic.apiType != null) {
              logicData.apiType = getRefLogic.apiType;
            } */
            // 入参对象的赋值
            LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, executeParams, logicData, undefined, 2, '', 'FUNC', 0);

            // 调用方法
            let modelServiceName = LogicManagerUtil.toLowerFirstCase(`${getRefLogic.className}LogicService`);
            const upperModelCode = LogicManagerUtil.toLowerFirstCase(`${getRefLogic.className}`);
            if (this.data.refObjType === 'ENTITY') {
                modelServiceName = `${upperModelCode}LogicService`;
            } else if (this.data.refObjType === 'DTO') {
                modelServiceName = `${upperModelCode}MasterService`;
            }
            const inputAssignName = actionInParams.join(', ');

            // 根据设置的返回值变量，生成相应的方法调用代码
            const returnVariable = logicData.variables.find(m => m.id === this.data.returnVarId);

            // swagger特殊处理
            if (isSwagger && returnVariable) {
                // url 后置处理
                if (query.length < 2) {
                    query.clear();
                }
                const url = `String url = "${getRefLogic.urlPrefix}" + "${getRefLogic.url}"` + path + query + `;`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, url, true);

                let returnRealType = LogicGenerateUtil.getParamDataType(this.logicType, 'OUTPUT', returnVariable, logicData, undefined);
                let returnVarName = LogicGenerateUtil.getVarNameById('VARIABLE', returnVariable.id, logicData);
                if (returnVariable.isArray) {
                    // 如果为分页查询，为分页的包装类
                    returnRealType = `List<${returnRealType}>`;
                    returnVarName = `${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
                }

                if (actionInParams.length > 0) {
                    // 有请求体
                    const str = `HttpEntity<Object> requestEntity = new HttpEntity<Object>(${actionInParams[0]});`;
                    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, str, true);
                } else {
                    // 没有请求体
                    const str = `HttpEntity<Object> requestEntity = new HttpEntity<Object>(null);`;
                    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, str, true);
                }
                if (isSwaggerPageData) {
                    returnRealType = `PageData<${returnRealType}>`;
                }
                const str = `ParameterizedTypeReference<ResponseInfo<${returnRealType}>> responseBodyType = new ParameterizedTypeReference<ResponseInfo<${returnRealType}>>() {};`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, str, true);
                const methodType = getRefLogic.methodType;
                const str1 = `${returnRealType} ${returnVarName} = restTemplate.exchange(url, HttpMethod.${methodType}, requestEntity, responseBodyType).getBody().getData();`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, str1, true);
            } else if (returnVariable) {
                let returnRealType = LogicGenerateUtil.getParamDataType(this.logicType, 'OUTPUT', returnVariable, logicData, undefined);
                let returnVarName = LogicGenerateUtil.getVarNameById('VARIABLE', returnVariable.id, logicData);
                const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicApiType);
                // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>
                if (isPaginatedApi && !logicData.isConnectorLogic) {
                    // 如果为分页查询，为分页的包装类
                    if (this.data.refObjType === 'ENTITY') {
                        // 高级查询
                        const isAdvance = LogicGenerateUtil.DEFAULT_ADVANCE.includes(logicApiType);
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
                const isArrayList = logicApiType === 'FINDALL' || logicApiType === 'BATCH_FINDONE' || logicApiType === 'BATCH_CREATE' || logicApiType === 'EXPORT';
                if (isArrayList) {
                    // 如果为分页查询，为分页的包装类
                    returnRealType = `List<${returnRealType}>`;
                    returnVarName = `${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
                }
                // 解决根据条件查询数量（listCount、deleteByParam）后端返回值类型不匹配问题
                const isLisCount = logicApiType === 'COUNT_SEARCH' || logicApiType === 'DELETE_BY_PARAM';
                if (isLisCount) {
                    returnRealType = `Long`;
                }

                // 有返回值：List<DepartmentPO> departmentPO = departmentService.pageList(pageIndex, pageSize, query);
                strCode = (`${returnRealType} ${returnVarName} = ${modelServiceName}.${LogicManagerUtil.toLowerFirstCase(getRefLogic.code)}(${inputAssignName});`);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
            } else {
                // 无返回值：departmentService.pageList(pageIndex, pageSize, query);
                strCode = (`${modelServiceName}.${LogicManagerUtil.toLowerFirstCase(getRefLogic.code)}(${inputAssignName});`);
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
