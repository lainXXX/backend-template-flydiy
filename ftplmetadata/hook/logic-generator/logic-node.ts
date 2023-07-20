import { LogicGraphicNodeData, LogicNodeData, LogicGraphicEdgeData, LogicEdgeData, DataDomainListVO, LogicGetByIdVO } from './interface';
import { LogicSqlVO, LogicVariableVO, LogicInputParamVO, LogicOutputParamVO, LogicSystemVO, DataModelVO } from './logic-vo';
import { StringBuilder } from './base/string-builder';
import { LogicManagerUtil } from './logic-manager';
import { NoteLogicNode } from './components/note-logic-node';

/**
 * 逻辑边(抽象)
 * any: LogicEdgeData由各个组件控制它的类型
 * @author 韦志华
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class LogicEdge<T = { [index: string]: any }> {
  // 逻辑边类型
  type!: string;
  // 逻辑节点数据(保存数据)
  data: LogicEdgeData<T> = {
    id: '',
    label: '',
  } as LogicEdgeData<T>;

  /**
   * 转换成数据
   */
  toData(): LogicGraphicEdgeData {
    return {
      type: this.type,
      data: this.data,
    };
  }
}

/**
 * 逻辑节点(抽象)
 * any: LogicNodeData由各个组件控制它的类型
 * @author 韦志华
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export abstract class LogicNode<T = { [index: string]: any }> {
  // 逻辑节点类型
  type!: string;
  // 逻辑类型
  logicType: string = 'BACKEND';
  // 上一个流程节点
  preLogicNode?: LogicNode;
  // 下一个流程节点
  nextLogicNode?: LogicNode;
  // 是否子流程终点
  isSubFlowEnd: boolean = false;
  // 节点注释
  comment?: string;
  // 逻辑节点数据(保存数据)
  data: LogicNodeData<T> = {
    id: '',
    x: 0,
    y: 0,
    label: '',
  } as LogicNodeData<T>;

  /**
   * 初始化逻辑流程
   */
  public initLogicFlow(currentNodeId: string, allData: LogicNodeData<T>[], allNodes: LogicNode[], allEdges: LogicEdge[], subflowEndNodeId: string | undefined): void {
    // 初始化基本数据
    // console.log(this.type + '---开始初始化逻辑流程节点：' + this.data.label);
    const currentData = allData.find(m => m.id === currentNodeId);
    if (currentData) {
      this.data = currentData;
      this.comment = this.getNodeComment(this.data.id, 0, allNodes, allEdges);
    }

    // 如果节点为子流程的终结点，无需再初始化
    if (this.isSubFlowEnd) {
      return;
    }

    // 获取下一节点
    const nextNode = this.getNextNode(this.data.id, this.data.label, allNodes, allEdges);
    if (!nextNode) {
      this.nextLogicNode = undefined;
      return;
    }

    // console.log(this.type + '---初始化条件下一节点：' + nextNode.data.label);
    // 如果节点为和终结点相同，无需再初始化
    if (nextNode.data.id === subflowEndNodeId) {
      return;
    }
    // 设置开始节点的下一个节点
    nextNode.preLogicNode = this;
    this.nextLogicNode = nextNode;
    nextNode.initLogicFlow(nextNode.data.id, allData, allNodes, allEdges, subflowEndNodeId);
  }

  /**
   * 获取下一节点
   */
  protected getNextNode(nodeId: string, nodeLabel: string, allNodes: LogicNode[], allEdges: LogicEdge[]): LogicNode | undefined {
    // 获取以开始节点为源头的线，设置开始节点的下一个节点
    const edge = allEdges.find(m => m.data.source === nodeId);
    if (!edge) {
      return undefined;
    }
    const nextNodeId = edge.data.target;
    return allNodes.find(m => m.data.id === nextNodeId);
  }

  /**
   * 获取节点的注释
   */
  protected getNodeComment(nodeId: string, level: number, allNodes: LogicNode[], allEdges: LogicEdge[]): string {
    const edges = allEdges.filter(m => m.data.target === nodeId);
    const ownCode = new StringBuilder();
    for (const edge of edges) {
      const sourceId = edge.data.source;
      const noteNode = allNodes.find(m => m.type === 'NoteLogicNode' && m.data.id === sourceId);
      if (noteNode) {
        const noteLogicNode = noteNode as NoteLogicNode;
        // 处理属性对象
        const { type, content } = noteLogicNode.data;
        const flag = type === 'doc';
        const codeStr = flag ? `/** \r\n` : '// ';
        LogicManagerUtil.appendWithSpace(level, ownCode, codeStr, false);

        const codeBody = flag ? ` ${content}\r\n` : `${content}`;
        LogicManagerUtil.appendWithSpace(level, ownCode, codeBody, false);

        const codeEnd = type === 'doc' ? `*/` : '';
        LogicManagerUtil.appendWithSpace(level, ownCode, codeEnd, true);
      }
    }

    return ownCode.toString();
  }

  /**
   * 逻辑节点生成代码
   */
  abstract generateCode(logicData: LogicGenerateData): Promise<string>;

  /**
   * 转换成数据
   */
  toData(): LogicGraphicNodeData {
    return {
      type: this.type,
      data: this.data,
    };
  }
}

/**
 * 生成代码所需的数据
 */
export class LogicGenerateData {
  code!: string;
  name!: string;
  className!: string;
  mainType?: string; // 数据-逻辑类型：LogicMainType：FRONTEND：前端、BACKEND：后端
  subType?: string; // 数据-逻辑类型：LogicSubType：CUSTOM: 自定义逻辑、MODEL: 模型导入、SWAGGER: Swagger导入、Reference：引用逻辑
  apiType: string = 'NONE'; // 数据-api类型：LogicApiType：SEARCH、FINDONE、CREATE、UPDATE
  level: number = 2; // 代码缩进层级
  logics!: LogicGetByIdVO[];
  inputParams: LogicInputParamVO[] = []; // 数据-入参列表
  outputParams: LogicOutputParamVO[] = []; // 数据-出参列表
  variables: LogicVariableVO[] = []; // 数据-变量列表
  sqlModels: LogicSqlVO[] = []; // 数据-Sql模型列表
  dataTypes!: DataDomainListVO[]; // 数据-数据类型列表
  sysFunctions!: LogicSystemVO[]; // 数据-系统函数列表
  dataModels!: DataModelVO[]; // 数据-数据模型列表
  dataModelMethods!: LogicSystemVO[]; // 数据-数据模型列表
  logicDataByNodeId: Map<string, LogicGetByIdVO> = new Map<string, LogicGetByIdVO>(); // 存储逻辑节点的id对应的逻辑数据
  parentPropertyName!: string;
  hasVarPageQuery: boolean = false; // 用于控制PageQuery中间参数的重复使用
}

export {
  LogicNodeData,
};
