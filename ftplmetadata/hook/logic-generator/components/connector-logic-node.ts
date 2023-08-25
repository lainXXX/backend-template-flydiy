import { StringBuilder } from '../base/string-builder';
import { LogicGenerateUtil } from '../base/logic-generate-util';
import { ConnectorLogicNodeData } from '../interface';
import { LogicGenerateData, LogicNode } from '../logic-node';
import { LogicManagerUtil } from '../logic-manager';

/**
 * 连接器组件生成代码
 */
export class ConnectorLogicNode extends LogicNode<ConnectorLogicNodeData> {
  /**
   * 覆写生成代码方法
   * 连接器只能有一个出参，kernel导入时候做了动态处理(对应只能有一个body)   一个入参能把所有参数传入到连接器就行，连接器会做处理
   */
  public override async generateCode(logicData: LogicGenerateData): Promise<string> {
    const ownCode = new StringBuilder();

    // 节点代码标识
    let strCode = '';
    strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
    // strCode = `// ${this.data.label}: 生成的代码-->`;
    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
    const isIterator = LogicManagerUtil.isIterable(this.data.rows);
    const pageInputParams = [];
    const pageParamNames = ['varInPageIndex', 'varInPageSize'];
    const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(this.data.apiType);
    if (isIterator) {
      // 根据入参映射，生成调用方法所需的所有参数的定义及其赋值：VarType varName = assignValue
      const actionInParams = []; // 所有的入参参数列表
      const executeParams = []; // 需要赋值的入参参数（对象或对象列表）
      for (const inputParam of this.data.rows) {
        // 对对象、列表、列表对象的赋值处理
        let varName = LogicGenerateUtil.getVarNameById(inputParam.varType, inputParam.varFieldId, logicData);
        if (isPaginatedApi && pageParamNames.includes(varName)) {
          pageInputParams.push(varName);
          // actionInParams.push(varName);
          continue;
        }
        if (inputParam.varIsArray) {
          varName = `${varName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
        }
        actionInParams.push(varName);

        // 需要赋值的参数
        executeParams.push(inputParam);
      }

      logicData.connectorNodeMethodName = this.data.methodName;

      // 入参对象的赋值
      LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, executeParams, logicData, undefined, 2, undefined, 'CONNECTOR', 0);

      const modelServiceName = LogicManagerUtil.toLowerFirstCase('connectorService');

      const inputAssignName = actionInParams.join(', ');

      // 根据设置的返回值变量，生成相应的方法调用代码
      const returnVariable = logicData.variables.find(m => m.id === this.data.returnVarId);

      let random = '';
      if (returnVariable) {
        // 获取逻辑出参名称的随机数做统一处理
        const returnVariableName = returnVariable.name;
        if (returnVariableName.length > 10 && returnVariableName.includes(LogicManagerUtil.VARIABLE_SEPARATOR)) {
          random = returnVariableName.substring(returnVariableName.indexOf(LogicManagerUtil.VARIABLE_SEPARATOR));
        }
      }
      const connectorOutputName = 'connectorOutput' + random;
      let connectorInputName = 'connectorInput' + random;

      // 获取方法入参
      const methodInput = actionInParams[0];

      if (actionInParams.length > 0) {
        LogicManagerUtil.appendWithSpace(2, ownCode, `String ${connectorInputName} = cn.hutool.json.JSONUtil.toJsonStr(${methodInput});`, true);
      } else {
        LogicManagerUtil.appendWithSpace(2, ownCode, `String ${connectorInputName} = "{}";`, true);
      }

      if (isPaginatedApi) {
        connectorInputName = 'inPageIndex, inPageSize, ' + connectorInputName;
      }

      if (returnVariable) {
        // 有返回值时：生成调用连接器的方法
        LogicManagerUtil.appendWithSpace(2, ownCode, `String ${connectorOutputName} = ${modelServiceName}.${this.data.methodName}(${connectorInputName});`, true);
        // let returnRealType = LogicGenerateUtil.getParamDataType(this.logicType, 'OUTPUT', returnVariable, logicData, undefined);
        let returnRealType = LogicManagerUtil.toUpperFirstCase('connector') + this.data.methodName + 'VO';
        if (returnVariable.dataDomainId !== LogicManagerUtil.DATA_DOMAIN_OBJECT) {
          const type = logicData.dataTypes.find(m => m.id === returnVariable.dataDomainId);
          if (type) {
            returnRealType = type.codeFieldType!;
          }
        }
        const realType = returnRealType;
        // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>
        // if (isPaginatedApi) {
        //  returnRealType = `PageData<${returnRealType}>`;
        // }
        // if (logicData.logicPrefixClassName) {
        //   returnRealType = logicData.logicPrefixClassName + returnRealType;
        // }
        // 校验数据是否为空 否则转换报错
        LogicManagerUtil.appendWithSpace(2, ownCode, `if (StrUtil.equals(${connectorOutputName}, "{}")) {`, true);
        LogicManagerUtil.appendWithSpace(3, ownCode, `return null;`, true);
        LogicManagerUtil.appendWithSpace(2, ownCode, `}`, true);

        // 获取方法出参属性名称
        let returnVarName = LogicManagerUtil.getVarNameByParam('VARIABLE', returnVariable);
        if (returnVariable.isArray) {
          returnRealType = `List<${returnRealType}>`;
          returnVarName = `${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
        }

        // 出参处理
        // if (isPaginatedApi) {
        //           LogicManagerUtil.appendWithSpace(2, ownCode, `${returnRealType} ${returnVarName} = cn.hutool.json.JSONUtil.toBean(${connectorOutputName}, new TypeReference< ${returnRealType} >() {}, true);`, true);
        //         } else
        if (returnVariable.isArray) {
          LogicManagerUtil.appendWithSpace(2, ownCode, `cn.hutool.json.JSONArray jsonArray = cn.hutool.json.JSONUtil.parseArray(${connectorOutputName});`, true);
          LogicManagerUtil.appendWithSpace(2, ownCode, `${returnRealType} ${returnVarName} = jsonArray.toList(${realType}.class);`, true);
        } else if (returnVariable.dataDomainId === LogicManagerUtil.DATA_DOMAIN_BOOL) {
          LogicManagerUtil.appendWithSpace(2, ownCode, `${returnRealType} ${returnVarName} = cn.hutool.core.util.StrUtil.equals(${connectorOutputName}, "true");`, true);
        } else if (returnVariable.dataDomainId === LogicManagerUtil.DATA_DOMAIN_STRING) {
          LogicManagerUtil.appendWithSpace(2, ownCode, `${returnRealType} ${returnVarName} = ${connectorOutputName};`, true);
        } else if (returnVariable.dataDomainId === LogicManagerUtil.DATA_DOMAIN_INT) {
          LogicManagerUtil.appendWithSpace(2, ownCode, `${returnRealType} ${returnVarName} = cn.hutool.core.util.NumberUtil.parseInt(${connectorOutputName});`, true);
        } else if (returnVariable.dataDomainId === LogicManagerUtil.DATA_DOMAIN_LONG) {
          LogicManagerUtil.appendWithSpace(2, ownCode, `${returnRealType} ${returnVarName} = cn.hutool.core.util.NumberUtil.parseLong(${connectorOutputName});`, true);
        } else {
          LogicManagerUtil.appendWithSpace(2, ownCode, `${returnRealType} ${returnVarName} = cn.hutool.json.JSONUtil.toBean(${connectorOutputName}, ${returnRealType}.class);`, true);
        }
      } else {
        LogicManagerUtil.appendWithSpace(2, ownCode, `connectorService.${this.data.methodName}(${connectorInputName});`, true);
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

  public async generateCode12(logicData: LogicGenerateData): Promise<string> {
    // 定义方法的所有变量，以便方法体使用
    const ownCode = new StringBuilder();
    const pageParamNames = ['inPageIndex', 'inPageSize'];
    const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);

    // 获取所有入参
    const inParams = logicData.inputParams;
    const inParamTypeList: string[] = [];
    if (inParams && inParams.length > 0) {
      // 遍历入参获取所有属性名
      inParams.forEach(m => {
        const lowerPropertyName = LogicManagerUtil.PARAM_INPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(m.name);
        // 分页查询需要去除pageIndex、pageSize参数
        if (isPaginatedApi && pageParamNames.includes(lowerPropertyName)) {
          return;
        }
        if (lowerPropertyName) {
          if (m.isArray) {
            inParamTypeList.push(`${lowerPropertyName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`);
          } else {
            inParamTypeList.push(`${lowerPropertyName}`);
          }
        }
      });
    }
    // 源代码存储
    if (inParams.length > 1 || (inParams.length === 1 && inParams[0].dataDomainId !== LogicManagerUtil.DATA_DOMAIN_OBJECT)) {
      // 入参有多个或者只有一个并且不是Object类型    有多个等于是包了一层JSONObject
      LogicManagerUtil.appendWithSpace(2, ownCode, `cn.hutool.json.JSONObject object = new cn.hutool.json.JSONObject();`, true);
      inParams.forEach((m, index) => {
        LogicManagerUtil.appendWithSpace(2, ownCode, `object.set("${m.name}", ${inParamTypeList[index]});`, true);
      });
      LogicManagerUtil.appendWithSpace(2, ownCode, `String parse = object.toString();`, true);
    } else {
      if (inParams.length === 1) {
        LogicManagerUtil.appendWithSpace(2, ownCode, `String parse = cn.hutool.json.JSONUtil.toJsonStr(${inParamTypeList[0]});`, true);
      } else {
        LogicManagerUtil.appendWithSpace(2, ownCode, `String parse = "{}";`, true);
      }
    }

    const inParamType = inParamTypeList.join(', ');
    const connectDate = this.data;
    const returnVariable = logicData.variables.find(m => m.id === connectDate.returnVarId);
    if (returnVariable) {
      // 有返回值时：生成调用连接器的方法
      LogicManagerUtil.appendWithSpace(2, ownCode, `String varOutData = connectorService.${connectDate.methodName}(parse);`, true);
      let returnRealType = LogicGenerateUtil.getParamDataType(this.logicType, 'VARIABLE', returnVariable, logicData, undefined);
      if (logicData.logicPrefixClassName) {
        returnRealType = logicData.logicPrefixClassName + returnRealType;
      }
      // 校验数据是否为空 否则转换报错
      LogicManagerUtil.appendWithSpace(2, ownCode, `if (StrUtil.equals(varOutData, "{}")) {`, true);
      LogicManagerUtil.appendWithSpace(3, ownCode, `return null;`, true);
      LogicManagerUtil.appendWithSpace(2, ownCode, `}`, true);

      // 出参处理
      if (returnVariable.isArray) {
        LogicManagerUtil.appendWithSpace(2, ownCode, `cn.hutool.json.JSONArray jsonArray = cn.hutool.json.JSONUtil.parseArray(varOutData);`, true);
        LogicManagerUtil.appendWithSpace(2, ownCode, `return jsonArray.toList(${returnRealType}.class);`, true);
      } else if (returnVariable.dataDomainId === LogicManagerUtil.DATA_DOMAIN_BOOL) {
        LogicManagerUtil.appendWithSpace(2, ownCode, `return cn.hutool.core.util.StrUtil.equals(varOutData, "true");`, true);
      } else if (returnVariable.dataDomainId === LogicManagerUtil.DATA_DOMAIN_STRING) {
        LogicManagerUtil.appendWithSpace(2, ownCode, `return varOutData;`, true);
      } else if (returnVariable.dataDomainId === LogicManagerUtil.DATA_DOMAIN_INT) {
        LogicManagerUtil.appendWithSpace(2, ownCode, `return cn.hutool.core.util.NumberUtil.parseInt(varOutData);`, true);
      } else if (returnVariable.dataDomainId === LogicManagerUtil.DATA_DOMAIN_LONG) {
        LogicManagerUtil.appendWithSpace(2, ownCode, `return cn.hutool.core.util.NumberUtil.parseLong(varOutData);`, true);
      } else {
        LogicManagerUtil.appendWithSpace(2, ownCode, `return cn.hutool.json.JSONUtil.toBean(varOutData, ${returnRealType}.class);`, true);
      }
    } else {
      LogicManagerUtil.appendWithSpace(2, ownCode, `connectorService.${connectDate.methodName}(parse);`, true);
    }

    return ownCode.toString();
  }
}
