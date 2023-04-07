import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {EachNodeData, LogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

export class EachLogicNode extends LogicNode<EachNodeData> {
    private static EachBodyLabelName = '循环体';

    // 条件为true时的开始节点
    eachStartLogicNode!: LogicNode;

    public override initLogicFlow(currentNodeId: string, allData: LogicNodeData<EachNodeData>[], allNodes: LogicNode[], allEdges: LogicEdge[], subflowEndNodeId: string | undefined): void {
        // 初始化基本数据
        console.log(this.type + '---循环---初始化逻辑流程节点：' + this.data.label);
        const currentData = allData.find(m => m.id === currentNodeId);
        if (currentData) {
            this.data = currentData;
        }

        // 循环节点有两个出口，一个是Each的循环体开始节点，一个是下一节点
        const edges = allEdges.filter(m => m.data.source === this.data.id);
        if (edges) {
            // Each的循环体开始节点
            const eachBodyEdge = edges.find(m => m.data.label === EachLogicNode.EachBodyLabelName);
            if (eachBodyEdge) {
                const nextNodeId = eachBodyEdge.data.target;
                const nextNode = allNodes.find(m => m.data.id === nextNodeId);
                if (nextNode) {
                    // 循环体的子流程，并传入结束节点为：each节点Id
                    nextNode.initLogicFlow(nextNode.data.id, allData, allNodes, allEdges, eachBodyEdge.data.source);
                    this.eachStartLogicNode = nextNode;
                    this.eachStartLogicNode.preLogicNode = this;
                }
            }

            // 下一节点
            const nextEdge = edges.find(m => m.data.label !== EachLogicNode.EachBodyLabelName);
            if (nextEdge) {
                const nextNodeId = nextEdge.data.target;
                const nextNode = allNodes.find(m => m.data.id === nextNodeId);
                if (nextNode) {
                    // 如果节点为和终结点相同，无需再初始化
                    if (nextNode.data.id === subflowEndNodeId) {
                        return;
                    }

                    // 设置开始节点的下一个节点
                    nextNode.initLogicFlow(nextNode.data.id, allData, allNodes, allEdges, undefined);
                    nextNode.preLogicNode = this;
                    this.nextLogicNode = nextNode;
                }
            }
        }
    }

    /**
     * 逻辑节点生成代码
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        // 定义方法的所有变量，以便方法体使用
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (`// ${this.data.label}: 生成的代码-->`);
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        let eachVarName = '';
        let eachVarValue = '';
        switch (this.data.assignType) {
            case 'Dynamic':
                eachVarName = LogicGenerateUtil.getVarNameById(this.data.dynamicType, this.data.dynamicFieldId, logicData);
                break;
            case 'Static':
                eachVarName = this.data.staticValue;
                break;
            case 'Expression':
                eachVarName = this.data.expression;
                eachVarValue = `${this.data.expression}.get(i)`;
                break;
        }

        if (!eachVarName) {
            throw new Error(`循环节点：${this.data.label}未设置循环对象`);
        }

        const itemPath = this.data.refParamPath.split('/');
        if (itemPath.length < 2 || itemPath.length > 3) {
            throw new Error(`循环节点：${this.data.label}不支持选中的循环对象的层级，仅支持两级内的列表对象。`);
        }

        if (this.data.startIndex && this.data.endIndex) {
            strCode = `for (int i = ${this.data.startIndex}; i < ${this.data.endIndex}; i++) {`;
        } else if (this.data.startIndex) {
            strCode = `for (int i = ${this.data.startIndex}; i < ${eachVarName}.size(); i++) {`;
        } else if (this.data.endIndex) {
            strCode = `for (int i = 0; i < ${this.data.endIndex}; i++) {`;
        } else {
            strCode = `for (int i = 0; i < ${eachVarName}.size(); i++) {`;
        }
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
        logicData.level = logicData.level + 1;

        // 使用表达式中的设置，生成循环体使用的当前变量的定义，例如：DepartmentQuery current_item = inInObject.getInObjectList().get(i);
        const variableId = this.data.refVariableId;
        const varType = this.getVariableTypeNameByPath(itemPath, logicData);
        const varName = LogicGenerateUtil.getVarNameById('VARIABLE', variableId, logicData);
        strCode = `${varType} ${varName} = ${eachVarValue};`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        // 获取Each方法体
        if (this.eachStartLogicNode) {
            strCode = await this.eachStartLogicNode.generateCode(logicData);
            LogicManagerUtil.appendWithSpace(0, ownCode, strCode, true);
        }
        logicData.level = logicData.level - 1;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, '}', true);

        // 执行下一节点
        if (this.nextLogicNode) {
            strCode = await this.nextLogicNode.generateCode(logicData);
            LogicManagerUtil.appendWithSpace(0, ownCode, strCode, true);
        }

        return ownCode.toString();
    }

    /**
     * 根据选中循环列表对象的路径（inputRoot/xxxxxxx(主对象Id)/yyyyyy（属性Id））获取变量的类型
     */
    private getVariableTypeNameByPath(itemPath: string[], logicData: LogicGenerateData): string {
        let itemParamId = '';
        let itemMainParamId = '';
        if (itemPath.length >= 3) {
            // 选中为二级列表对象，例如： inInObject.getInObjectList()，路径：inputRoot/xxxxxxx(主对象Id)/yyyyyy（属性Id）
            itemMainParamId = itemPath[1];
            itemParamId = itemPath[2];
        } else if (itemPath.length === 2) {
            // 选中为一级列表对象，例如：inInObjectList，路径： inputRoot/xxxxxxx(对象Id)
            itemParamId = itemPath[1];
        }

        const itemType = itemPath[0] === 'inputRoot'
            ? 'INPUT'
            : itemPath[0] === 'outputRoot'
                ? 'OUTPUT'
                : 'VARIABLE';
        let mainAssign = '';
        if (itemMainParamId) {
            const mainParam = LogicGenerateUtil.getParamById(itemType, itemMainParamId, logicData);
            if (mainParam) {
                mainAssign = LogicGenerateUtil.getParamDataType('BACKEND', itemType, mainParam, logicData, undefined);
            }
        }
        const param = LogicGenerateUtil.getParamById(itemType, itemParamId, logicData);
        if (param) {
            return LogicGenerateUtil.getParamDataType('BACKEND', itemType, param, logicData, mainAssign);
        }

        return '';
    }
}
