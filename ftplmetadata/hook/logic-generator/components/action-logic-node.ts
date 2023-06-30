import { StringBuilder } from '../base/string-builder';
import { LogicGenerateUtil } from '../base/logic-generate-util';
import { LogicParamBase, LogicVariableVO } from '../logic-vo';
import {ActionNodeData, AssignRow, AssignRowDetail, ModelColumnVO, ModelDetailsGetByIdVO} from '../interface';

import { LogicGenerateData, LogicNode } from '../logic-node';
import { LogicManagerUtil } from '../logic-manager';
import {MD} from "@flydiy/sandbox";

export class ActionLogicNode extends LogicNode<ActionNodeData> {

  /**
   * 执行动作组件生成代码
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
    // 记录原本的逻辑类型
    const apiType = logicData.apiType;
    // 获取模型及接口方法签名、返回值数据，生成调用模型方法的代码
    const modelDetail = logicData.dataModels.find(m => m.id === this.data.refObjId);
    const modelMethod = logicData.dataModelMethods.find(m => m.id === this.data.refFunId);
    // 设置服务节点调用的模型接口类型
    logicData.apiType = modelMethod!.subType;

    let strCode = '';
    const ownCode = new StringBuilder();
    strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
    // strCode = `// ${this.data.label}: 生成的代码-->`;
    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

    // 高级查询
    const isAdvance = LogicGenerateUtil.DEFAULT_ADVANCE.includes(logicData.apiType);
    let masterVar = '';
    if (this.data.refObjType === 'DTO') {
      masterVar = `Master`;
    }
    const advancePrefix = LogicManagerUtil.toUpperFirstCase(modelDetail!.name) + masterVar + LogicManagerUtil.toUpperFirstCase(modelMethod!.name);

    const pageInputParams = [];
    const pageParamNames = ['inPageIndex', 'inPageSize'];
    const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
    const isIterator = LogicManagerUtil.isIterable(this.data.rows);
    if (isIterator) {
      // 根据入参映射，生成调用方法所需的所有参数的定义及其赋值：VarType varName = assignValue
      let actionInParams = []; // 所有的入参参数列表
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
          if (isPaginatedApi && pageParamNames.includes(assignParam.assignValue)) {
            if (assignParam.assignType === 'Static') {
              const staticValue = assignParam.staticValue;
              pageInputParams.push(staticValue + 'L');
            } else {
              pageInputParams.push(assignValue);
            }
          } else {
            if (isAdvance) {
              // 对对象、列表、列表对象的赋值处理
              const varName = LogicGenerateUtil.getVarNameById(inputParam.varType, inputParam.varFieldId, logicData);

              actionInParams.push(varName);

              // 需要赋值的参数
              executeParams.push(inputParam);
            } else {
              if (assignParam.assignType === 'Static') {
                actionInParams.push(assignParam.staticValue);
              } else {
                actionInParams.push(assignValue);
              }
            }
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

      // 处理分页查询入参参数的包装类：PageQuery pageQuery
      const pageQueryName = LogicGenerateUtil.DEFAULT_PAGE_QUERY_VAR_NAME;
      if (pageInputParams.length > 0) {
        logicData.hasVarPageQuery = true;
        strCode = `PageQuery ${pageQueryName} = new PageQuery();`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
        pageInputParams.forEach(m => {
          if (m === 'inPageIndex') {
            strCode = (`${pageQueryName}.setPageIndex(${m});`);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
          } else {
            strCode = (`${pageQueryName}.setPageSize(${m});`);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
          }
        });
      }

      // 入参对象的赋值
      LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, executeParams, logicData, undefined, 2, advancePrefix);

      // 调用方法
      let modelServiceName = LogicManagerUtil.toLowerFirstCase(`${modelDetail!.name}Service`);
      const lowerModelCode = LogicManagerUtil.toLowerFirstCase(`${modelDetail!.name}`);
      const upperModelCode = LogicManagerUtil.toUpperFirstCase(`${modelDetail!.name}`);
      if (this.data.refObjType === 'ENTITY') {
        modelServiceName = `${lowerModelCode}Service`;
      } else if (this.data.refObjType === 'DTO') {
        modelServiceName = `${lowerModelCode}MasterService`;
      }

      // 设置查询规则，并使用查询规则特有的Service：ModelNameServiceRule.list();
      const searchRuleMap = this.getSearchRule(logicData);
      const searchRuleListName = `varQueryRuleList`;
      const hasSearchRule = LogicGenerateUtil.DEFAULT_SEARCH_RULE.includes(logicData.apiType);
      // 配置了条件筛选
      if (hasSearchRule && (searchRuleMap.size > 0 || this.data.sorts)) {
        let modelConvertName = `${upperModelCode}Convert`;
        const searchRuleMapName = `varSearchRuleMap`;
        const searchSortMapName = `varSortMap`;
        let QueryRuleList = 'toQueryRuleList';
        let returnValue = '';
        if (this.data.refObjType === 'ENTITY') {
          modelServiceName = `${lowerModelCode}ServiceRule`;
          modelConvertName = `${upperModelCode}Convert`;

          // 普通查询
          const mapDef = `Map<String, String> ${searchRuleMapName} = new HashMap<String, String>();`;
          LogicManagerUtil.appendWithSpace(logicData.level, ownCode, mapDef, true);
          const oneMap = searchRuleMap.get(`${upperModelCode}`);
          if (oneMap) {
            for (const searchRule of oneMap.entries()) {
              const searchDef = `${searchRuleMapName}.put("${searchRule[0]}", "${searchRule[1]}");`;
              LogicManagerUtil.appendWithSpace(logicData.level, ownCode, searchDef, true);
            }
          }
          returnValue = `List<${upperModelCode}QueryRule>`;
        } else if (this.data.refObjType === 'DTO') {
          modelServiceName = `${lowerModelCode}MasterServiceRule`;
          modelConvertName = `${upperModelCode}MasterConvert`;

          QueryRuleList = 'toMasterQueryRule';
          // 主子查询
          const mapDef = `Map<String, Map<String, String>> ${searchRuleMapName} = new HashMap<String, Map<String, String>>();`;
          LogicManagerUtil.appendWithSpace(logicData.level, ownCode, mapDef, true);
          for (const searchRule of searchRuleMap.keys()) {
            const createMap = `Map<String, String> ${searchRule} = new HashMap<String, String>();`;
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, createMap, true);
            const map = searchRuleMap.get(`${searchRule}`);
            if (map) {
              for (const son of map.entries()) {
                const searchDef = `${searchRule}.put("${son[0]}", "${son[1]}");`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, searchDef, true);
              }
              const searchDef = `${searchRuleMapName}.put("${searchRule}", ${searchRule});`;
              LogicManagerUtil.appendWithSpace(logicData.level, ownCode, searchDef, true);
            }
          }
          returnValue = `${upperModelCode}MasterQueryRule`;
        }
        actionInParams.push(searchRuleMapName);

        const sortMap = `Map<String, String> ${searchSortMapName} = new HashMap<String, String>();`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, sortMap, true);
        actionInParams.push(searchSortMapName);
        // 获取当前查询表ID
        const tableId = this.data.refObjId;
        // 查询表详情
        const model = MD.models.find(m => m.id == tableId);
        const modelColumns : ModelColumnVO[] =[]
        for (const modelColumn of MD.modelColumns) {
          if (modelColumn.modelId !== tableId) {
            continue;
          }
          modelColumns.push({
            name:modelColumn.name,
            displayName: modelColumn.displayName,
            id: modelColumn.id
          })
        }

        const modelDetail : ModelDetailsGetByIdVO = {
          createdBy: "",
          createdDate: undefined,
          displayName: "",
          id: model.id,
          lastModifiedBy: "",
          lastModifiedDate: undefined,
          modelColumns: modelColumns
        }
        let sortType = '';
        if (this.data.sorts) {
          for (const sort of this.data.sorts) {
            if (sort.sortType === 'ASC') {
              sortType = 'orderByAsc';
            } else {
              sortType = 'orderByDesc';
            }
            for (const columns of modelDetail.modelColumns) {
              if (columns.id === sort.sortFieldId) {
                const searchDef = `${searchSortMapName}.put("${columns.name}", "${sortType}");`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, searchDef, true);
              }
            }
          }
        }

        const searchRuleParams = actionInParams.join(', ');
        const convertMethod = `${returnValue} ${searchRuleListName} = ${modelConvertName}.${QueryRuleList}(${searchRuleParams});`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, convertMethod, true);
        // 查询规则，拼凑
        actionInParams = [];
        actionInParams.push(searchRuleListName);
      }

      if (pageInputParams.length > 0) {
        actionInParams.push(pageQueryName);
      }
      // 调用函数的入参变量，例如：pageIndex, pageSize, query
      const inputAssignName = actionInParams.join(', ');

      // 高级查询需要特殊处理：将String转换为对象后，使用转换后的对象为钩子函数的入参，见：ActionLogicNode
      //    示例：ParentAdvanceListOneCriteria varInAdvance = cn.hutool.json.JSONUtil.toBean(inAdvance, ParentAdvanceListOneCriteria.class);
      //              UserMasterPlugin.beforeOnAdvancePageList(varInAdvance, "advancePageList");
      if (isAdvance && actionInParams.length > 0) {
        let pluginVarName = actionInParams.join(', ');
        if (isPaginatedApi) {
          // 需要将分页查询参数排出：varPageQuery
          pluginVarName = actionInParams.filter(m => m !== pageQueryName).join(', ');
        }
        const lowerClassName = LogicManagerUtil.toLowerFirstCase(logicData.className);
        const lowerMethodName = LogicManagerUtil.toLowerFirstCase(logicData.code);
        const upperMethodName = LogicManagerUtil.toUpperFirstCase(logicData.code);
        strCode = `// 前置钩子函数-->`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
        strCode = `${lowerClassName}Plugin.beforeOn${upperMethodName}(${pluginVarName}, "${lowerMethodName}");`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
      }

      // 根据设置的返回值变量，生成相应的方法调用代码
      const returnVariable = logicData.variables.find(m => m.id === this.data.returnVarId);
      if (returnVariable) {
        let returnRealType = this.getReturnType('VARIABLE', returnVariable, logicData);
        let returnVarName = LogicManagerUtil.getVarNameByParam('VARIABLE', returnVariable);
        // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>，高级查询添加Advance前缀
        const isAdvance = LogicGenerateUtil.DEFAULT_ADVANCE.includes(logicData.apiType);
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
        const isArrayList = LogicGenerateUtil.DEFAULT_RETURN_TYPE.includes(logicData.apiType);
        if (isArrayList) {
          // 如果为分页查询，为分页的包装类
          returnRealType = `List<${returnRealType}>`;
          returnVarName = `${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}`;
        }
        // 解决根据条件查询数量（listCount、deleteByParam）后端返回值类型不匹配问题（无用代码？？？）
        const isLisCount = logicData.apiType === 'COUNT_SEARCH' ||
          logicData.apiType === 'DELETE_BY_PARAM' ||
          logicData.apiType === 'ADVANCE_COUNT_SEARCH';
        if (isLisCount) {
          returnRealType = `Long`;
        }

        // 有返回值：List<DepartmentPO> departmentPO = departmentService.pageList(pageIndex, pageSize, query);
        if (logicData.apiType === 'TREE_LIST') { // 树形接口
          strCode = (`${returnRealType} ${returnVarName} = ${modelServiceName}.${modelMethod!.name}(${inputAssignName},"${logicData.parentPropertyName}");`);
        } else {
          strCode = (`${returnRealType} ${returnVarName} = ${modelServiceName}.${modelMethod!.name}(${inputAssignName});`);
        }
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
      } else {
        // 无返回值：departmentService.pageList(pageIndex, pageSize, query);
        strCode = (`${modelServiceName}.${modelMethod!.name}(${inputAssignName});`);
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
      }
    }
    // 回归原本的逻辑类型
    logicData.apiType = apiType;
    // 执行下一个节点
    let nextNodeCode = '';
    if (this.nextLogicNode) {
      nextNodeCode = await this.nextLogicNode.generateCode(logicData);
      LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
    }
    return ownCode.toString();
  }

  /**
   * 获取返回值类型
   */
  private getReturnType<T extends LogicParamBase<T>>(paramType: string, paramBase: T, logicData: LogicGenerateData): string {
    const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
    const isApprovalFlowApi = logicData.apiType === 'WORK_FLOW_APPROVAL';
    const domainData = logicData.dataTypes.find(m => m.id === paramBase.dataDomainId);
    if (domainData && domainData.id !== LogicManagerUtil.DATA_DOMAIN_OBJECT) {
      return domainData.codeFieldType!;
    }
    const logicClassName = LogicManagerUtil.toUpperFirstCase(logicData.className);
    const logicCode = LogicManagerUtil.toUpperFirstCase(logicData.code);
    // eslint-disable-next-line no-case-declarations
    let varSuffix = 'VO';
    // eslint-disable-next-line no-case-declarations
    let paramRealType = paramBase as LogicVariableVO;
    // 处理分页包装类，去除包装类，获取实际的返回对象
    if (isPaginatedApi && paramRealType.children.length > 0) {
      const childType = paramRealType.children.find(m => m.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT);
      if (childType) {
        paramRealType = childType as LogicVariableVO;
      }
    }
    if (paramRealType) {
      const varParamType = paramRealType.refParamType ? paramRealType.refParamType : 'OUTPUT';
      const varObjectType = paramRealType.refObjectType ? paramRealType.refObjectType : 'ENTITY';
      const method = logicData.dataModelMethods.find(m => m.subType === logicData.apiType);
      const methodCode = method ? LogicManagerUtil.toUpperFirstCase(method.name) : '';
      varSuffix = LogicManagerUtil.getApiTypeSuffix(varParamType, logicData.apiType, true);
      if (paramRealType.refObjectType) {
        // 处理引用对象为数据模型规则：数据模型--模型Code+后缀；主从模型--模型Code+Master+后缀
        const model = logicData.dataModels.find(m => m.id === paramRealType.refObjectId);
        const upperModelName = model ? LogicManagerUtil.toUpperFirstCase(model.name) : '';
        if (varObjectType === 'ENTITY') {
          // 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去
          if (isPaginatedApi && varParamType === 'OUTPUT') {
            return `${upperModelName + methodCode + varSuffix}`;
          }
          // 导入导出接口特殊处理：需要添加方法名称，用来区分类型不同调用对象
          // eslint-disable-next-line no-mixed-operators
          if (((logicData.apiType === LogicGenerateUtil.DEFAULT_EXPORT_TYPE || logicData.apiType === LogicGenerateUtil.DEFAULT_IMPORT_TYPE) && varParamType === 'INPUT') ||
            // eslint-disable-next-line no-mixed-operators
            (logicData.apiType === LogicGenerateUtil.DEFAULT_EXPORT_TYPE && varParamType === 'OUTPUT')) {
            return `${upperModelName + methodCode + varSuffix}`;
          }
          return `${upperModelName + varSuffix}`;
          // return mainAssign
          //   ? `${upperMainAssign + methodCode + upperModelName + varSuffix}`
          //   : `${upperModelName + methodCode + varSuffix}`;
        } else if (varObjectType === 'DTO') {
          // 分页查询接口特殊处理：去除出参包装类类型时，不能将Rows的类型包含进去
          if (isPaginatedApi && varParamType === 'OUTPUT') {
            return `${upperModelName + LogicGenerateUtil.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}`;
          }

          return `${upperModelName + LogicGenerateUtil.DEFAULT_DTO_SUFFIX + methodCode + varSuffix}`;
        }

        // 处理引用对象为Sql模型规则：数据模型--模型Code+后缀；
        const sql = logicData.sqlModels.find(m => m.id === paramRealType.refObjectId);
        if (sql) {
          return sql.name + varSuffix;
        }
      }

      if (isApprovalFlowApi) {
        return 'ApprovalForm';
      }
    }

    return logicClassName + logicCode + varSuffix;
  }

  /**
   * 获取字段设置的查询规则
   */
  private getSearchRule(logicData: LogicGenerateData): Map<string, Map<string, string>> {
    const varMap = new Map<string, Map<string, string>>();
    this.getAllTreeNode(this.data.rows, varMap, logicData, '');
    return varMap;
  }

  /**
   * 根据属性Id，递归查找参数下的参数对象
   * @param params 所有的参数列表
   * @param result 转换后的Map
   * @param logicData
   * @param parentId 当前节点的方法执行的父节点
   */
  private getAllTreeNode(params: AssignRow[], result: Map<string, Map<string, string>>, logicData: LogicGenerateData, parentId: string) {
    const varMap = new Map<string, string>();
    let k = '';
    for (const row of params) {
      const rowDetail: AssignRowDetail = LogicGenerateUtil.getAssignDetail(this.logicType, row, logicData, undefined, 0, undefined);
      // 是否表达式
      if (rowDetail.searchRule && (rowDetail.assignType !== 'Dynamic' || rowDetail.dynamicFieldId !== '')) {
        varMap.set(LogicManagerUtil.toLowerFirstCase(rowDetail.varRawName), rowDetail.searchRule);
      }
      // 判断是否有子属性
      if (row.children && row.children.length > 0) {
        const nowVar = rowDetail.varParam as LogicVariableVO;
        if (nowVar && nowVar.refObjectId) {
          // 有子属下表示是对象，获取当前对象对应的模型ID，当作父节点透传下去
          this.getAllTreeNode(row.children, result, logicData, nowVar.refObjectId);
        }
      }
      if (varMap.size > 0 && k === '') {
        k = this.getModelById(parentId, logicData);
      }
    }
    if (varMap.size > 0) {
      result.set(k, varMap);
    }
  }

  /**
   * 根据ID获取模型数据
   *
   * @param id
   * @param logicData
   */
  private getModelById(id: string, logicData: LogicGenerateData): string {
    const model = logicData.dataModels.find(a => a.id === id);
    if (model && model.name) {
      return model.name;
    }
    return '';
  }
}
