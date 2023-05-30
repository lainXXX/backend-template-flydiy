import { DataDomainListVO, LogicEdgeData, LogicGetByIdVO, LogicNodeData, LogicParamType, ModelDetailsGetByIdVO } from './interface';
import { LogicEdge, LogicEdge as LogicGenEdge, LogicGenerateData as LogicGenData, LogicNode as LogicGenNode, LogicNode } from './logic-node';
import { StartLogicNode } from './components/start-logic-node';
import { ActionLogicNode } from './components/action-logic-node';
import { EndLogicNode } from './components/end-logic-node';
import { AssignLogicNode } from './components/assign-logic-node';
import { FuncLogicNode } from './components/func-logic-node';
import { ConditionLogicNode } from './components/condition-logic-node';
import { EachLogicNode } from './components/each-logic-node';
import { SqlLogicNode } from './components/sql-logic-node';
import { DataModelVO, LogicParamBase, LogicSystemParamVO, LogicSystemVO, LogicVariableVO, LogicVO } from './logic-vo';
import { UUIDUtil } from '@flydiy/lowcode-designer/utils';
import { StringBuilder } from './base/string-builder';
import { RaiseExceptionLogicNode } from './components/raise-exception-logic-node';
import { NoteLogicNode } from './components/note-logic-node';
import { ConnectorLogicNode } from './components/connector-logic-node';
import { AiLogicNode } from './components/ai-logic-node';
import { AssignRow } from '../logic-component/assign/interface';
import { LogicUpdateForm, LogicManager, DataDomainManager, LogicGraphicNodeData, LogicGraphicEdgeData } from '../store';

export class LogicManagerUtil {
  public static PARAM_INPUT_PREFIX = 'in';
  public static PARAM_OUTPUT_PREFIX = 'out';
  public static PARAM_VARIABLE_PREFIX = 'var';
  public static PARAM_SQL_PREFIX = 'sql';
  public static PARAM_MODEL_PREFIX = 'mdl';
  public static PARAM_SQL_INPUT_PREFIX = 'sqlIn';
  public static PARAM_SQL_OUTPUT_PREFIX = 'sqlOut';
  /**
   * 换行字符串
   */
  public static BREAK_LINE = '\r\n';
  /**
   * 缩进字符串
   */
  public static SPACE_CHAR = '  ';
  /**
   * 字段类型：String
   */
  public static DATA_DOMAIN_STRING = 'TEXT';
  /**
   * 字段类型：Boolean
   */
  public static DATA_DOMAIN_BOOL = 'BOOL';
  /**
   * 字段类型：Int
   */
  public static DATA_DOMAIN_INT = 'INT';
  /**
   * 字段类型：Long
   */
  public static DATA_DOMAIN_LONG = 'LONG';
  /**
   * 字段类型：Decimal
   */
  public static DATA_DOMAIN_DECIMAL = 'DECIMAL';
  /**
   * 字段类型：DateTime
   */
  public static DATA_DOMAIN_DATETIME = 'DATETIME';
  /**
   * 字段类型：Object
   */
  public static DATA_DOMAIN_OBJECT = 'OBJECT';
  /**
   * 需要排除的字段类型：引用关系-REF、选项列表(多选)、选项列表(单选)
   */
  public static DATA_DOMAIN_EXCEPTS = ['CHAR_ID', 'USER_ID', 'FLOW', 'TENANT_ID', 'SEQ', 'LONG_ID', 'REF', 'MASTER_SLAVE'];
  public static DATA_DOMAIN_SPECIAL_STRING = ['CHAR_ID', 'USER_ID', 'FLOW', 'TENANT_ID', 'SEQ', 'REF', 'MASTER_SLAVE'];
  public static DATA_DOMAIN_SPECIAL_LONG = ['LONG_ID'];
  /**
   * 默认的分页页面参数：pageIndex
   */
  public static DEFAULT_PAGE_PARAMS_PAGE_INDEX = {
    id: UUIDUtil.uuid(), // Id
    name: 'pageIndex', // 名称
    displayName: '分页页码', // 显示名称
    dataDomainId: this.DATA_DOMAIN_LONG, // 数据域Id
    isArray: false, // 是否数组
    remark: '分页页码', // 描述
    sort: 1, // 排序
    systemId: '',
    type: 'INPUT' as LogicParamType,
  } as LogicSystemParamVO;

  /**
   * 默认的分页页面参数：pageSize
   */
  public static DEFAULT_PAGE_PARAMS_PAGE_SIZE = {
    id: UUIDUtil.uuid(), // Id
    name: 'pageSize', // 名称
    displayName: '分页大小', // 显示名称
    dataDomainId: this.DATA_DOMAIN_LONG, // 数据域Id
    isArray: false, // 是否数组
    remark: '分页大小', // 描述
    sort: 1, // 排序
    systemId: '',
    type: 'INPUT' as LogicParamType,
  } as LogicSystemParamVO;

  /**
   * 默认的分页页面参数：total
   */
  public static DEFAULT_PAGE_PARAMS_PAGE_TOTAL = {
    id: UUIDUtil.uuid(), // Id
    name: 'total', // 名称
    displayName: '总记录数', // 显示名称
    dataDomainId: this.DATA_DOMAIN_LONG, // 数据域Id
    isArray: false, // 是否数组
    remark: '总记录数', // 描述
    sort: 1, // 排序
    systemId: '',
    type: 'OUTPUT' as LogicParamType,
  } as LogicSystemParamVO;

  /**
   * 默认的返回结果-是否成功：data
   */
  public static DEFAULT_DATA_PARAMS_SUCCESS = {
    id: UUIDUtil.uuid(), // Id
    name: 'data', // 名称
    displayName: '返回结果-是否成功', // 显示名称
    dataDomainId: this.DATA_DOMAIN_BOOL, // 数据域Id
    isArray: false, // 是否数组
    remark: '返回结果-是否成功', // 描述
    sort: 1, // 排序
    systemId: '',
    type: 'OUTPUT' as LogicParamType,
  } as LogicSystemParamVO;

  /**
   * 默认的返回结果-是否成功：data
   */
  public static DEFAULT_DATA_PARAMS_COUNT = {
    id: UUIDUtil.uuid(), // Id
    name: 'data', // 名称
    displayName: '查询到的数量', // 显示名称
    dataDomainId: this.DATA_DOMAIN_LONG, // 数据域Id
    isArray: false, // 是否数组
    remark: '查询到的数量', // 描述
    sort: 1, // 排序
    systemId: '',
    type: 'OUTPUT' as LogicParamType,
  } as LogicSystemParamVO;

  /**
   * 根据type创建LogicNode
   * general为保存的数据
   */
  public static createNode(type: string, data: LogicNodeData): LogicNode {
    let control: LogicNode;
    switch (type) {
    case 'StartLogicNode':
      control = new StartLogicNode();
      break;
    case 'ActionLogicNode':
      control = new ActionLogicNode();
      break;
    case 'AssignLogicNode':
      control = new AssignLogicNode();
      break;
    case 'FuncLogicNode':
      control = new FuncLogicNode();
      break;
    case 'ConditionLogicNode':
      control = new ConditionLogicNode();
      break;
    case 'EachLogicNode':
      control = new EachLogicNode();
      break;
    case 'SqlLogicNode':
      control = new SqlLogicNode();
      break;
    case 'ConnectorLogicNode':
      control = new ConnectorLogicNode();
      break;
    case 'AiLogicNode':
      control = new AiLogicNode();
      break;
    case 'NoteLogicNode':
      control = new NoteLogicNode();
      break;
    case 'RaiseExceptionLogicNode':
      control = new RaiseExceptionLogicNode();
      break;
    default:
      control = new EndLogicNode();
      break;
    }
    control.type = type;
    if (data) {
      Object.assign(control.data, data);
    }
    return control;
  }

  /**
   * 根据type创建LogicNode
   * general为保存的数据
   */
  public static createEdge(type: string, data?: LogicEdgeData): LogicEdge {
    let control: LogicEdge;
    switch (type) {
    case 'LogicEdge':
      control = new LogicEdge();
      break;
    case 'ConditionFalseLogicEdge':
      control = new LogicEdge();
      control.data.label = 'false';
      break;
    case 'ConditionTrueLogicEdge':
      control = new LogicEdge();
      control.data.label = 'true';
      break;
    case 'FuncLogicNode':
      control = new LogicEdge();
      control.data.label = '循环体';
      break;
    default:
      control = new LogicEdge();
      break;
    }
    control.type = type;
    if (data) {
      Object.assign(control.data, data);
    }
    return control;
  }

  public static isIterable(obj: object): boolean {
    if (obj === null || obj === undefined) {
      return false;
    }

    return typeof obj[Symbol.iterator] === 'function';
  }

  /**
   * 根据变量类型及Api接口类型， 获取到参数对象定义的后缀
   *  1. 查询类型的命名规则：varName + 'Query'
   *  2. 新增/更新类型的命名规则为：varName + 'Form'
   *  3. 返回对象的命名规则为：varName + 'VO'
   * @param paramType 变量类型：INPUT、OUTPUT
   * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
   * @param isModel 是否模型
   * @return string Api接口方法的出入列表
   */
  public static getApiTypeSuffix(paramType: string, apiType: string, isModel: boolean) {
    if (paramType === 'INPUT') {
      switch (apiType) {
      // 新增、保存
      case 'SAVE': // 代码模板类型：CREATE
      case 'UPDATE':
      case 'SAVE_OR_UPDATE':
      case 'BATCH_CREATE':
      case 'BATCH_UPDATE':
      case 'UPDATE_OPTIMIZE':
      case 'START_WORK_FLOW':
      case 'START_MASTER_WORK_FLOW':
      case 'WORK_FLOW_APPROVAL':
      case 'IMPORT':
        return isModel ? 'Form' : 'LogicForm';
        // 查询
      case 'SEARCH':
      case 'FINDALL':
      case 'COUNT_SEARCH':
      case 'DELETE_BY_PARAM':
      case 'FINDONE_BY_PARAM':
      case 'EXPORT':
      case 'DOWNLOAD_TEMPLATE':
      case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
      case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
      case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
      case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
        return isModel ? 'Query' : 'LogicQuery';
      default:
        return isModel ? 'Query' : 'LogicQuery';
      }
    } else if (paramType === 'OUTPUT') {
      switch (apiType) {
      // 返回对象
      case 'FIND_BY_ID':// 代码模板类型：FINDONE
      case 'BATCH_FINDONE':
      case 'SEARCH':
      case 'FINDONE_BY_PARAM':
      case 'FINDALL':
      case 'EXPORT':
      case 'DOWNLOAD_TEMPLATE':
      case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
      case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
      case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
      case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
        return isModel ? 'VO' : 'LogicVO';
      default:
        return isModel ? 'VO' : 'LogicVO';
      }
    } else if (paramType === 'SQL') {
      return isModel ? 'SqlVO' : 'SqlQuery';
    }
    return '';
  }

  /**
   * 根据变量对象的设置及变量引用对象，获取变量定义的名称（带前缀：in、out、var、sql、mdl）
   * @param paramType 变量类型：INPUT、OUTPUT、VARIABLE、SQL、MODEL
   * @param param 参数
   * @return string 赋值对象定义的名称
   */
  public static getVarNameByParam<T extends LogicParamBase<T>>(paramType: string, param: T): string {
    switch (paramType) {
    case 'INPUT':
      if (param) {
        return this.PARAM_INPUT_PREFIX + this.toUpperFirstCase(param.name);
      }
      break;
    case 'OUTPUT':
      if (param) {
        return this.PARAM_OUTPUT_PREFIX + this.toUpperFirstCase(param.name);
      }
      break;
    case 'VARIABLE':
      if (param) {
        // 防止重复varOut
        if (param.name.startsWith(this.PARAM_VARIABLE_PREFIX + 'Out')) {
          return param.name;
        }
        // 需要获取子类的refParamType数据做判断
        const variable = param as LogicVariableVO;
        const varParamName = variable.refParamType === 'INPUT'
          ? this.PARAM_VARIABLE_PREFIX + 'In' + this.toUpperFirstCase(param.name)
          : this.PARAM_VARIABLE_PREFIX + 'Out' + this.toUpperFirstCase(param.name);

        return varParamName;
      }
      break;
    case 'SQL':
      if (param) {
        return this.PARAM_SQL_PREFIX + this.toUpperFirstCase(param.name);
      }
      break;
    case 'MODEL':
      if (param) {
        return this.PARAM_MODEL_PREFIX + this.toUpperFirstCase(param.name);
      }
      break;
    }
    return ``;
  }

  /**
   * 根据Api接口类型及数据模型对象，获取方法的出入参列表
   * @param apiType Api接口类型（LogicApiType：SEARCH、FINDONE、CREATE、UPDATE）及模型Id
   * @param model 数据模型对象
   * @return LogicSystemParamVO[] Api接口方法的出入列表
   */
  public static getModelAllParams(apiType: string | undefined, model: ModelDetailsGetByIdVO): LogicSystemParamVO[] {
    const idColumn = model.modelColumns.find(m => m.isPrimaryKey === '1');
    if (!idColumn) {
      return [];
    }
    const result = [];
    // 入参处理
    switch (apiType) {
    // 入参为：Id
    case 'FIND_BY_ID': // 根据id查询，findById
    case 'DELETE_BY_ID': // 根据id删除，deleteById
      result.push({
        id: UUIDUtil.uuid(), // Id
        name: idColumn.fieldName, // 名称
        displayName: idColumn.displayName, // 显示名称
        dataDomainId: idColumn.dataDomainId, // 数据域Id
        datatype: idColumn.datatype, // 数据域Id
        isArray: false, // 是否数组
        remark: idColumn.name, // 描述
        sort: 1, // 排序
        systemId: model.id,
        type: 'INPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO
        refObjectId: model.id,
      } as LogicSystemParamVO);
      break;
      // 入参为：List<String> ids
    case 'BATCH_FINDONE': // 根据IDS查询，findByIds
    case 'BATCH_DELETE': // 根据IDS删除，deleteByIds
      result.push({
        id: UUIDUtil.uuid(), // Id
        name: idColumn.fieldName, // 名称
        displayName: idColumn.displayName, // 显示名称
        dataDomainId: idColumn.dataDomainId, // 数据域Id
        datatype: idColumn.datatype, // 数据域Id
        isArray: true, // 是否数组
        remark: idColumn.name, // 描述
        sort: 1, // 排序
        systemId: model.id,
        type: 'INPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
        refObjectId: model.id,
      } as LogicSystemParamVO);
      break;
      // 入参为单个对象：ModelEntity
    case 'SAVE': // 单条新增，save
    case 'UPDATE': // 单条更新，update
    case 'SAVE_OR_UPDATE': // 单条新增或更新，saveOrUpdate
    case 'DELETE_BY_PARAM': // 根据条件删除，deleteByParam
    case 'FINDONE_BY_PARAM': // 单条记录查询，listOne
    case 'COUNT_SEARCH': // 根据条件查询数量，listCount
    case 'FINDALL': // 不分页查询，list
    case 'EXPORT': // 导出，export
    case 'IMPORT': // 导入，import
    case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
    case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
    case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
    case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
      // eslint-disable-next-line no-case-declarations
      const modelObj = {
        id: UUIDUtil.uuid(), // Id
        name: model.code, // 名称
        displayName: model.displayName, // 显示名称
        dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        datatype: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        isArray: false, // 是否数组
        remark: model.name, // 描述
        sort: 1, // 排序
        systemId: '',
        type: 'INPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
        refObjectId: model.id,
        children: [] as LogicSystemParamVO[],
      };
      model.modelColumns.forEach(column => {
        modelObj.children.push({
          id: UUIDUtil.uuid(), // Id
          name: column.fieldName, // 名称
          displayName: column.displayName, // 显示名称
          dataDomainId: column.dataDomainId, // 数据域Id
          datatype: column.datatype, // 数据域Id
          isArray: false, // 是否数组
          remark: column.name, // 描述
          sort: 1, // 排序
          systemId: model.id,
          type: 'INPUT' as LogicParamType,
          refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
          refObjectId: column.id,
        } as LogicSystemParamVO);
      });
      result.push(modelObj);
      break;
      // 入参为列表对象：List<ModelEntity>
    case 'BATCH_CREATE': // 批量新增，saveBatch
    case 'BATCH_UPDATE': // 批量更新，updateBatch
      // eslint-disable-next-line no-case-declarations
      const modelObjList = {
        id: UUIDUtil.uuid(), // Id
        name: model.code, // 名称
        displayName: model.displayName, // 显示名称
        dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        datatype: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        isArray: true, // 是否数组
        remark: model.name, // 描述
        sort: 1, // 排序
        systemId: '',
        type: 'INPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
        refObjectId: model.id,
        children: [] as LogicSystemParamVO[],
      };
      model.modelColumns.forEach(column => {
        modelObjList.children.push({
          id: UUIDUtil.uuid(), // Id
          name: column.fieldName, // 名称
          displayName: column.displayName, // 显示名称
          dataDomainId: column.dataDomainId, // 数据域Id
          datatype: column.datatype, // 数据域Id
          isArray: false, // 是否数组
          remark: column.name, // 描述
          sort: 1, // 排序
          systemId: model.id,
          type: 'INPUT' as LogicParamType,
          refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
          refObjectId: column.id,
        } as LogicSystemParamVO);
      });
      result.push(modelObjList);
      break;
      // 分页查询
    case 'SEARCH':
      result.push(this.DEFAULT_PAGE_PARAMS_PAGE_INDEX);
      result.push(this.DEFAULT_PAGE_PARAMS_PAGE_SIZE);
      // eslint-disable-next-line no-case-declarations
      const queryObj = {
        id: UUIDUtil.uuid(), // Id
        name: model.code, // 名称
        displayName: model.displayName, // 显示名称
        dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        datatype: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        isArray: false, // 是否数组
        remark: model.name, // 描述
        sort: 1, // 排序
        systemId: '',
        type: 'INPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
        refObjectId: model.id,
        children: [] as LogicSystemParamVO[],
      };
      model.modelColumns.forEach(column => {
        queryObj.children.push({
          id: UUIDUtil.uuid(), // Id
          name: column.fieldName, // 名称
          displayName: column.displayName, // 显示名称
          dataDomainId: column.dataDomainId, // 数据域Id
          datatype: column.datatype, // 数据域Id
          isArray: false, // 是否数组
          remark: column.name, // 描述
          sort: 1, // 排序
          systemId: model.id,
          type: 'INPUT' as LogicParamType,
          refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
          refObjectId: column.id,
        } as LogicSystemParamVO);
      });
      result.push(queryObj);
      break;
    default:
      break;
    }

    // 出参处理
    switch (apiType) {
    // 出参为单个对象：Id
    case 'SAVE': // 单条新增，save
      result.push({
        id: UUIDUtil.uuid(), // Id
        name: idColumn.fieldName, // 名称
        displayName: idColumn.displayName, // 显示名称
        dataDomainId: idColumn.dataDomainId, // 数据域Id
        datatype: idColumn.datatype, // 数据域Id
        isArray: false, // 是否数组
        remark: idColumn.name, // 描述
        sort: 1, // 排序
        systemId: model.id,
        type: 'OUTPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
        refObjectId: model.id,
      } as LogicSystemParamVO);
      break;
      // 出参为单个对象：List<String> ids
    case 'BATCH_CREATE': // 批量新增，saveBatch
      result.push({
        id: UUIDUtil.uuid(), // Id
        name: idColumn.fieldName, // 名称
        displayName: idColumn.displayName, // 显示名称
        dataDomainId: 'LONG', // 数据域Id
        datatype: 'long', // 数据域Id
        isArray: true, // 是否数组
        remark: idColumn.name, // 描述
        sort: 1, // 排序
        systemId: model.id,
        type: 'OUTPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
        refObjectId: model.id,
      } as LogicSystemParamVO);
      break;
      // 出参为单个对象：BOOL
    case 'UPDATE': // 单条更新，update
    case 'DELETE_BY_ID': // 根据id删除，deleteById
    case 'DELETE_BY_PARAM': // 根据条件删除，deleteByParam
    case 'SAVE_OR_UPDATE': // 单条新增或更新，saveOrUpdate
    case 'BATCH_DELETE': // 根据IDS删除，deleteByIds
    case 'BATCH_UPDATE': // 批量更新，updateBatch
    case 'IMPORT': // 导入，import
      result.push(this.DEFAULT_DATA_PARAMS_SUCCESS);
      break;
      // 出参为单个对象：LONG
    case 'COUNT_SEARCH': // 根据条件查询数量，listCount
    case 'ADVANCE_COUNT_SEARCH': // 高级根据条件查询数量，advanceCountSearch
      result.push(this.DEFAULT_DATA_PARAMS_COUNT);
      break;
      // 出参为单个对象：ModelEntity
    case 'FIND_BY_ID': // 根据id查询，findById
    case 'FINDONE_BY_PARAM': // 单条记录查询，listOne
    case 'ADVANCE_FINDONE_BY_PARAM': // 高级单条记录查询，advanceFindoneByParam
      // eslint-disable-next-line no-case-declarations
      const modelObj = {
        id: UUIDUtil.uuid(), // Id
        name: model.code, // 名称
        displayName: model.displayName, // 显示名称
        dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        datatype: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        isArray: false, // 是否数组
        remark: model.name, // 描述
        sort: 1, // 排序
        systemId: '',
        type: 'OUTPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
        refObjectId: model.id,
        children: [] as LogicSystemParamVO[],
      };
      model.modelColumns.forEach(column => {
        modelObj.children.push({
          id: UUIDUtil.uuid(), // Id
          name: column.fieldName, // 名称
          displayName: column.displayName, // 显示名称
          dataDomainId: column.dataDomainId, // 数据域Id
          datatype: column.datatype, // 数据域Id
          isArray: false, // 是否数组
          remark: column.name, // 描述
          sort: 1, // 排序
          systemId: model.id,
          type: 'OUTPUT' as LogicParamType,
          refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
          refObjectId: column.id,
        } as LogicSystemParamVO);
      });
      result.push(modelObj);
      break;
      // 出参为列表对象：List<ModelEntity>
    case 'BATCH_FINDONE': // 根据IDS查询，findByIds
    case 'FINDALL': // 不分页查询，list
    case 'ADVANCE_SEARCH': // 高级分页列表查询，advanceSearch
    case 'ADVANCE_FINDALL': // 高级不分页查询，advanceFindall
      // eslint-disable-next-line no-case-declarations
      const modelObjList = {
        id: UUIDUtil.uuid(), // Id
        name: model.code, // 名称
        displayName: model.displayName, // 显示名称
        dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        datatype: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        isArray: true, // 是否数组
        remark: model.name, // 描述
        sort: 1, // 排序
        systemId: '',
        type: 'OUTPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
        refObjectId: model.id,
        children: [] as LogicSystemParamVO[],
      };
      model.modelColumns.forEach(column => {
        modelObjList.children.push({
          id: UUIDUtil.uuid(), // Id
          name: column.fieldName, // 名称
          displayName: column.displayName, // 显示名称
          dataDomainId: column.dataDomainId, // 数据域Id
          datatype: column.datatype, // 数据域Id
          isArray: false, // 是否数组
          remark: column.name, // 描述
          sort: 1, // 排序
          systemId: model.id,
          type: 'OUTPUT' as LogicParamType,
          refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
          refObjectId: column.id,
        } as LogicSystemParamVO);
      });
      result.push(modelObjList);
      break;
      // 分页查询
    case 'SEARCH':
      // eslint-disable-next-line no-case-declarations
      const pageObj = {
        id: UUIDUtil.uuid(), // Id
        name: model.code, // 名称
        displayName: model.displayName, // 显示名称
        dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        datatype: LogicVO.DATATYPE_OBJECT, // 数据域Id
        isArray: false, // 是否数组
        remark: model.name, // 描述
        sort: 1, // 排序
        systemId: '',
        type: 'OUTPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
        refObjectId: model.id,
        children: [] as LogicSystemParamVO[],
      };
      pageObj.children.push(this.DEFAULT_PAGE_PARAMS_PAGE_TOTAL);
      pageObj.children.push(this.DEFAULT_PAGE_PARAMS_PAGE_INDEX);
      pageObj.children.push(this.DEFAULT_PAGE_PARAMS_PAGE_SIZE);
      // eslint-disable-next-line no-case-declarations
      const rows = {
        id: UUIDUtil.uuid(), // Id
        name: 'rows', // 名称
        displayName: model.displayName, // 显示名称
        dataDomainId: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        datatype: LogicVO.DATATYPE_OBJECT.id, // 数据域Id
        isArray: true, // 是否数组
        remark: model.displayName, // 描述
        sort: 1, // 排序
        systemId: '',
        type: 'OUTPUT' as LogicParamType,
        refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
        refObjectId: model.id,
        children: [] as LogicSystemParamVO[],
      };
      model.modelColumns.forEach(column => {
        rows.children.push({
          id: UUIDUtil.uuid(), // Id
          name: column.fieldName, // 名称
          displayName: column.displayName, // 显示名称
          dataDomainId: column.dataDomainId, // 数据域Id
          datatype: column.datatype, // 数据域Id
          isArray: false, // 是否数组
          remark: column.name, // 描述
          sort: 1, // 排序
          systemId: model.id,
          type: 'OUTPUT' as LogicParamType,
          refObjectType: 'ENTITY', // 现在默认只支持ENTITY，不支持主从对象DTO,
          refObjectId: column.id,
        } as LogicSystemParamVO);
      });
      pageObj.children.push(rows);
      result.push(pageObj);
      break;
    default:
      break;
    }

    return result as LogicSystemParamVO[];
  }

  /**
   * 获取生成代码所需数据
   */
  public static getLogicGenerateData(logic: LogicGetByIdVO, sysFunctions: LogicSystemVO[],
    dataModels: DataModelVO[], dataModelMethods: LogicSystemVO[], fieldTypes: DataDomainListVO[]): LogicGenData {
    const generateData = new LogicGenData();
    generateData.code = logic.code;
    generateData.name = logic.name;
    generateData.className = logic.className;
    generateData.mainType = logic.mainType;
    generateData.subType = logic.subType;
    generateData.apiType = logic.apiType ? logic.apiType : 'NONE';
    generateData.dataTypes = fieldTypes;
    generateData.sysFunctions = sysFunctions;
    generateData.dataModels = dataModels;
    generateData.dataModelMethods = dataModelMethods;
    generateData.inputParams = logic.inputParams;
    generateData.outputParams = logic.outputParams.filter(m => m.name !== 'message' && m.name !== 'statusCode'); // 去除包装类的字段
    generateData.variables = logic.variables;
    generateData.sqlModels = logic.sqlModels;
    generateData.level = 2;
    generateData.parentPropertyName = logic.parentPropertyName;
    return generateData;
  }

  /**
   * 生成代码
   */
  public static async generateCodeByData(startNodeId: string, allNodes: LogicGenNode[], allEdges: LogicGenEdge[],
    logic: LogicGetByIdVO, sysFunctions: LogicSystemVO[], dataModels: DataModelVO[],
    dataModelMethods: LogicSystemVO[], fieldTypes: DataDomainListVO[]): Promise<string> {
    const generateData = this.getLogicGenerateData(logic, sysFunctions, dataModels, dataModelMethods, fieldTypes);
    const allNodeData = allNodes.map(m => m.data);
    // 主流程
    // 设置主流程的数据
    const logicStartNode: StartLogicNode = new StartLogicNode();
    logicStartNode.initLogicFlow(startNodeId, allNodeData, allNodes, allEdges, undefined);
    // console.info('===========logicManager generateCodeByData=======');
    // console.info(generateData.variables);
    // 生成代码
    return await logicStartNode.generateCode(generateData);
  }

  /**
   * 批量保存导入后的代码
   */
  public static async saveAllLogicSourceCode(logicIds: string[]): Promise<void> {
    if (!(logicIds && logicIds.length > 0)) {
      return;
    }
    const logicManager = LogicManager.inject();
    const domainManager = DataDomainManager.inject();

    const sysFunctions = await logicManager.findAllSystemLogics();
    const modelWrappers = await logicManager.listModelByProjectId();
    const dataModels: DataModelVO[] = [];
    const dataModelMethods: LogicSystemVO[] = [];
    modelWrappers.forEach((modelWrapper) => {
      dataModels.push({
        id: modelWrapper.model.id,
        name: modelWrapper.model.code,
        displayName: modelWrapper.model.displayName,
        dataDomainId: '',
        datatype: '',
        isArray: false,
        remark: '',
        sort: 0,
        children: [],
      });
      // 每个模型下都有重复的接口方法，故只需要存储一次
      if (dataModelMethods.length === 0) {
        modelWrapper.modelMethods.forEach((method) => {
          dataModelMethods.push(method);
        });
      }
    });

    const fieldTypes: DataDomainListVO[] = await domainManager.findFieldType();
    const logics = await logicManager.batchGetLogic(logicIds);
    const updateDateList: LogicUpdateForm[] = [];
    for (const logic of logics) {
      // 创建逻辑节点
      const allNodes: LogicGenNode[] = [];
      logic.graphic.metadata.nodes.forEach((nodeData) => {
        const logicNode = LogicManagerUtil.createNode(nodeData.type, nodeData.data);
        allNodes.push(logicNode);
      });
      // 创建逻辑边
      const allEdges: LogicGenEdge[] = [];
      logic.graphic.metadata.edges.forEach((edgeData) => {
        const logicEdge = LogicManagerUtil.createEdge(edgeData.type, edgeData.data);
        allEdges.push(logicEdge);
      });

      const startNode = allNodes.find(m => m.type === 'StartLogicNode');
      if (!startNode) {
        continue;
      }
      const generateData = LogicManagerUtil.getLogicGenerateData(logic, sysFunctions, dataModels, dataModelMethods, fieldTypes);
      const allNodeData = allNodes.map(m => m.data);
      // 主流程
      // 设置主流程的数据
      startNode.initLogicFlow(logic.id, allNodeData, allNodes, allEdges, undefined);
      logic.graphic.sourceCode = await startNode.generateCode(generateData);
      const logicUpdateForm = this.toGenData(logic, allNodes, allEdges);
      updateDateList.push(logicUpdateForm);
    }
    await logicManager.batchUpdateLogic(updateDateList);
  }

  private static toGenData(logicInfo: LogicGetByIdVO, allNodes: LogicGenNode[], allEdges: LogicGenEdge[]): LogicUpdateForm {
    const nodes: LogicGraphicNodeData[] = allNodes.map((node) => {
      return node.toData();
    });
    const edges: LogicGraphicEdgeData[] = allEdges.map((edge) => {
      return edge.toData();
    });
    return {
      id: logicInfo.id,
      name: logicInfo.name,
      code: logicInfo.code,
      description: logicInfo.description,
      isPublic: logicInfo.isPublic,
      status: logicInfo.status,
      url: logicInfo.url,
      urlPrefix: logicInfo.urlPrefix,
      permission: logicInfo.permission,
      methodType: logicInfo.methodType,
      className: logicInfo.className,
      apiType: logicInfo.apiType,
      metadata: {
        id: logicInfo.graphic.metadata.id,
        label: logicInfo.name,
        logicId: logicInfo.graphic.metadata.logicId,
        nodes: nodes,
        edges: edges,
      },
      sourceCode: logicInfo.graphic.sourceCode,
    };
  }

  /**
   * 首字母大写
   */
  public static toUpperFirstCase(str: string): string {
    if (!str) {
      return str;
    }
    return str.slice(0, 1).toUpperCase() + str.slice(1);
  }

  /**
   * 首字母小写
   */
  public static toLowerFirstCase(str: string): string {
    if (!str) {
      return str;
    }
    return str.slice(0, 1).toLowerCase() + str.slice(1);
  }

  public static isInteger(str: string): boolean {
    return !!/^-?\d+$/.test(str);
  }

  public static isFloat(str: string): boolean {
    return !!/^(-?\d+)(\.\d+)?$/.test(str);
  }

  public static isBoolean(str: string): boolean {
    return str === 'true' || str === 'false';
  }

  public static isLong(str: string): boolean {
    return str.endsWith('L');
  }

  /**
   * 字符串添加N倍的空格字符串
   * @param nTimesSpace N倍首行缩进
   * @param ownCode 存储结果的StringBuilder对象
   * @param appendString 需要附加的字符串
   * @param hasBreakLine 是否需要附加的换行符
   */
  public static appendWithSpace(nTimesSpace: number | undefined, ownCode: StringBuilder, appendString: string, hasBreakLine: boolean): void {
    if (!nTimesSpace) {
      nTimesSpace = 0;
    }
    nTimesSpace = nTimesSpace * 2;
    if (appendString) {
      const hasNTimesSpace = nTimesSpace && nTimesSpace > 0;
      const breakLineString = hasBreakLine ? this.BREAK_LINE : '';
      if (hasNTimesSpace) {
        ownCode.append(this.SPACE_CHAR.repeat(nTimesSpace) + appendString + breakLineString);
      } else {
        ownCode.append(appendString + breakLineString);
      }
    }
  }

  /**
   * 重建参数的Id
   * @param root 参数
   */
  public static rebuildId<T>(root: LogicParamBase<T>) {
    root.id = UUIDUtil.uuid();
    if (root.children) {
      root.children.forEach(el => {
        this.rebuildId<T>(el);
      });
    }
  }

  /**
   * 拼接节点入参数据
   * @param subParam Api接口方法的出入列表
   * @returns 节点入参数据
   */
  public static constructRowData<T>(subParam: LogicParamBase<T>): AssignRow {
    const tempRows: AssignRow[] = [];
    if (subParam.dataDomainId === 'OBJECT' && subParam.children.length !== 0) {
      subParam.children.forEach(el => {
        tempRows.push(this.constructRowData(el as LogicSystemParamVO));
      });
    }
    return {
      // 转换为变量
      varType: 'VARIABLE', // subParam.type,
      varFieldId: subParam.id,
      varIsObject: subParam.dataDomainId === 'OBJECT',
      varIsArray: false,
      varPath: '',
      assignType: 'Dynamic',
      staticValue: '',
      dynamicType: '', // 右侧下拉框赋值类型：LogicParamType（入参：INPUT、出参：OUTPUT、变量：VARIABLE、Sql：SQL）
      dynamicFieldId: '',
      dynamicPath: '',
      expression: '',
      children: tempRows,
    };
  }
}
