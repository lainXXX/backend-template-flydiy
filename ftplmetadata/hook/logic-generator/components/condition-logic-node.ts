import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {ConditionNodeData, AssignRow, AssignRowDetail, LogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LinkedList} from '../base/linked-list';
import {LinkedNode} from '../base/linked-node';
import {LogicManagerUtil} from '../logic-manager';

/**
 * 条件组件生成代码
 */
export class ConditionLogicNode extends LogicNode<ConditionNodeData> {
    private static TrueLabelName = 'true';
    private static FalseLabelName = 'false';

    // 条件为true时的开始节点
    trueStartLogicNode!: LogicNode;
    // 条件为false时的开始节点
    falseStartLogicNode!: LogicNode;
    // 相交交点
    intersectNode!: LogicNode;

    /**
     * 覆写初始化流程路径的方法
     */
    public override initLogicFlow(currentNodeId: string, allData: LogicNodeData<ConditionNodeData>[], allNodes: LogicNode[], allEdges: LogicEdge[], subflowEndNodeId: string | undefined): void {
        // 初始化基本数据
        // console.log(this.type + '---开始---初始化逻辑流程节点：' + this.data.label);
        const currentData = allData.find(m => m.id === currentNodeId);
        if (currentData) {
            this.data = currentData;
            this.comment = this.getNodeComment(this.data.id, 0, allNodes, allEdges);
        }

        const trueLogicNode = this.getTrueStartNode(allNodes, allEdges);
        if (!trueLogicNode) {
            throw new Error(`找不到条件节点：${this.data.label}为【${ConditionLogicNode.TrueLabelName}】的连线`);
        }
        const falseLogicNode = this.getFalseStartNode(allNodes, allEdges);
        if (!falseLogicNode) {
            throw new Error(`找不到条件节点：${this.data.label}为【${ConditionLogicNode.TrueLabelName}】的连线`);
        }

        // 当“true条件分支“和”false的条件分支”的edge连线交汇后的节点，设置为条件节点的下一节点，即为if条件后的方法体；
        const intersectNode = this.getIntersectNode(trueLogicNode, falseLogicNode, allNodes, allEdges, subflowEndNodeId);
        if (!intersectNode) {
            throw new Error(`找不到条件节点：${this.data.label}的为${ConditionLogicNode.TrueLabelName}和${ConditionLogicNode.FalseLabelName}相交节点`);
        }
        // console.log(this.type + '---初始化条件true：' + this.data.label);
        // 将true连线中的所有节点从主流程中移除，并设置到子流程：trueLogicNode
        // true的子流程
        if (trueLogicNode.data.id !== intersectNode.data.id) {
            trueLogicNode.initLogicFlow(trueLogicNode.data.id, allData, allNodes, allEdges, intersectNode.data.id);
            trueLogicNode.preLogicNode = this;
            this.trueStartLogicNode = trueLogicNode;
        }

        // console.log(this.type + '---初始化条件false：' + this.data.label);
        // 将false连线中的所有节点从主流程中移除，并设置到子流程：falseLogicNode
        // false的子流程
        if (falseLogicNode.data.id !== intersectNode.data.id) {
            falseLogicNode.initLogicFlow(falseLogicNode.data.id, allData, allNodes, allEdges, intersectNode.data.id);
            falseLogicNode.preLogicNode = this;
            this.falseStartLogicNode = falseLogicNode;
        }

        // console.log(this.type + '---初始化条件相交节点：' + this.data.label);
        // 如果相交节点为子分支所属父节点(条件/循环),则当前节点为子分支的终结点
        if (intersectNode.data.id === subflowEndNodeId) {
            this.isSubFlowEnd = true;
            this.nextLogicNode = undefined;
        } else {
            intersectNode.initLogicFlow(intersectNode.data.id, allData, allNodes, allEdges, subflowEndNodeId);
            intersectNode.preLogicNode = this;
            this.nextLogicNode = intersectNode;
        }

        // 设置为相交节点为子流程的终点，备注：子流程结束标识，要先与true/false子流程设置
        this.isSubFlowEnd = true;
        this.intersectNode = intersectNode;
        // console.log(this.type + '---结束--初始化逻辑流程节点：' + this.data.label);
    }

    // 获取条件组件中连线最终相交的节点
    private getIntersectNode(trueLogicNode: LogicNode, falseLogicNode: LogicNode, allNodes: LogicNode[], allEdges: LogicEdge[], subflowEndNodeId: string | undefined): LogicNode | undefined {
        // 获取true流程至结尾的链表数据
        const trueNodeId = trueLogicNode.data.id;
        const trueLinkedEdge = new LinkedList<string>();
        trueLinkedEdge.push(trueNodeId);
        this.getLinkedNodeId(trueLinkedEdge, trueNodeId, allEdges, subflowEndNodeId);

        // 获取false流程至结尾的链表数据
        const falseNodeId = falseLogicNode.data.id;
        const falseLinkedEdge = new LinkedList<string>();
        falseLinkedEdge.push(falseNodeId);
        this.getLinkedNodeId(falseLinkedEdge, falseNodeId, allEdges, subflowEndNodeId);

        // 获取相交节点Id
        const trueHead = trueLinkedEdge.getHead();
        const falseHead = falseLinkedEdge.getHead();
        if (!trueHead || !falseHead) {
            return undefined;
        }
        const intersectNodeId = this.getIntersectNodeId(trueHead, falseHead);
        if (!intersectNodeId) {
            throw new Error(`找不到条件节点：${this.data.label} 的相交节点`);
        }
        const intersectNode = allNodes.find(m => m.data.id === intersectNodeId);
        if (!intersectNode) {
            throw new Error(`找不到条件节点：${this.data.label} 的相交节点`);
        }
        return intersectNode;
    }

    private EachBodyLabelName = '循环体';

    // 设置链表结构
    private getLinkedNodeId(linkedNodeId: LinkedList<string>, sourceId: string, allEdges: LogicEdge[], subflowEndNodeId: string | undefined) {
        // 判断链表的下一个节点，需要排除的下一个节点包括：下一个节点为条件的起始节点（sourceId）、循环节点的循环体（label=循环体）
        const edge = allEdges.find(m => m.data.source === sourceId && m.data.label !== this.EachBodyLabelName);
        if (edge && edge.data.target) {
            linkedNodeId.push(edge.data.target);
            if (subflowEndNodeId && sourceId === subflowEndNodeId) {
                return;
            }
            this.getLinkedNodeId(linkedNodeId, edge.data.target, allEdges, subflowEndNodeId);
        }
    }

    // 两个链表的第一个公共节点
    private getIntersectNodeId(pHead1: LinkedNode<string> | undefined, pHead2: LinkedNode<string> | undefined): string | undefined {
        // 双指针算法(后续扩展：有无环)
        // 两个链表有一个交点，那么a链表开头到节点的距离和b链表开头到节点的距离就是关键
        // 虽然距离 a 不一定等于 b 但是，a+b== b+a
        let a = pHead1;
        let b = pHead2;

        // 找到相同节点就结束
        while (a?.data !== b?.data) {
            a = a ? a.next : pHead2;// 走完自己，开始走另一个，这样在长度上就是相同的，逐个走完就行
            b = b ? b.next : pHead1;
        }
        return a?.data;
    }

    // 获取条件为true的开始节点
    private getTrueStartNode(allNodes: LogicNode[], allEdges: LogicEdge[]): LogicNode | undefined {
        const edges = allEdges.filter(m => m.data.source === this.data.id);
        const trueEdge = edges.find(m => m.data.label === ConditionLogicNode.TrueLabelName);
        if (!trueEdge) {
            return undefined;
        }
        const trueNodeId = trueEdge.data.target;
        const trueNode = allNodes.find(m => m.data.id === trueNodeId);
        if (!trueNode) {
            return undefined;
        }
        return trueNode;
    }

    // 获取条件为false的开始节点
    private getFalseStartNode(allNodes: LogicNode[], allEdges: LogicEdge[]): LogicNode | undefined {
        const edges = allEdges.filter(m => m.data.source === this.data.id);
        const falseEdge = edges.find(m => m.data.label === ConditionLogicNode.FalseLabelName);
        if (!falseEdge) {
            return undefined;
        }
        const falseNodeId = falseEdge.data.target;
        const falseNode = allNodes.find(m => m.data.id === falseNodeId);
        if (!falseNode) {
            return undefined;
        }
        return falseNode;
    }

    /**
     * 覆写生成代码方法
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        // 定义方法的所有变量，以便方法体使用
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
        // strCode = `// ${this.data.label}: 生成的代码-->`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        // 获取条件(已做校验，判断值一定是有的)
        const condition = this.getConditionString(logicData);

        // 条件为真时的代码块，如果和相交节点相同，无需生成代码，交由相交节点生成
        let trueBodyCode = '';
        logicData.level = logicData.level + 1;
        if (this.trueStartLogicNode && this.trueStartLogicNode.data.id !== this.intersectNode.data.id) {
            trueBodyCode = await this.trueStartLogicNode.generateCode(logicData);
        }

        // 条件为假时的代码块，如果和相交节点相同，无需生成代码，交由相交节点生成
        let falseBodyCode = '';
        if (this.falseStartLogicNode && this.falseStartLogicNode.data.id !== this.intersectNode.data.id) {
            falseBodyCode = await this.falseStartLogicNode.generateCode(logicData);
        }
        logicData.level = logicData.level - 1;

        // 条件后的相交节点生成的代码，向上查找是否有相同相交节点，如有，无需再次生成
        let nextNodeCode = '';
        const hasSome = this.hasSomePreIntersectNode(this.intersectNode.data.id, this.preLogicNode);
        // console.log(this.data.label + '---向上查找是否有相同相交节点：' + hasSome);
        if (this.nextLogicNode && !hasSome) {
            nextNodeCode = await this.nextLogicNode.generateCode(logicData);
        }

        if (trueBodyCode !== '' && falseBodyCode !== '' && nextNodeCode !== '') {
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (${condition}) {`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${trueBodyCode}`, false);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `} else {`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${falseBodyCode}`, false);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${nextNodeCode}`, true);
        } else if (trueBodyCode !== '' && falseBodyCode !== '') {
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (${condition}) {`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${trueBodyCode}`, false);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `} else {`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${falseBodyCode}`, false);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
        } else if (trueBodyCode !== '' && nextNodeCode !== '') {
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (${condition}) {`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${trueBodyCode}`, false);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${nextNodeCode}`, true);
        } else if (falseBodyCode !== '' && nextNodeCode !== '') {
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (!${condition}) {`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${falseBodyCode}`, false);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${nextNodeCode}`, true);
        } else if (trueBodyCode !== '') {
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (${condition}) {`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${trueBodyCode}`, false);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
        } else if (falseBodyCode !== '') {
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `if (!${condition}) {`, true);
            LogicManagerUtil.appendWithSpace(0, ownCode, `${falseBodyCode}`, false);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `}`, true);
        }

        // LogicGenerateUtil.appendWithSpace(0, ownCode, strCode, false);
        return ownCode.toString();
    }

    // 自下而上递归查找节点，判断是否已有的相交节点
    private hasSomePreIntersectNode(id: string, preNode: LogicNode | undefined): boolean {
        if (!preNode) {
            return false;
        }
        if (preNode.type === 'ConditionLogicNode') {
            const conditionNode = preNode as ConditionLogicNode;
            return conditionNode.intersectNode.data.id === id;
        }

        return this.hasSomePreIntersectNode(id, preNode.preLogicNode);
    }

    // 获取条件设置
    private getConditionString(logicData: LogicGenerateData): string {
        // 获取条件
        let condition = '';
        if (this.data.assignType === 'Static') {
            condition = this.data.staticValue;
        } else if (this.data.assignType === 'Dynamic') {
            const dynamicParam = LogicGenerateUtil.getParamById(this.data.dynamicType, this.data.dynamicFieldId, logicData);
            if (dynamicParam) {
                condition = dynamicParam.name;
            }
        } else {
            condition = this.data.expression;
        }
        return condition;
    }
}
