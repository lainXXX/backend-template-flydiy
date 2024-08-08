import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {EachNodeData, LogicNodeData} from '../interface';
import {LogicEdge, LogicGenerateData, LogicNode} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

/**
 * 循环组件生成代码
 */
export class EachLogicNode extends LogicNode<EachNodeData> {
    private static EachBodyLabelName = '循环体';

    // 条件为true时的开始节点
    eachStartLogicNode!: LogicNode;

    /**
     * 覆写逻辑流程路径的方法
     */
    public override initLogicFlow(currentNodeId: string, allData: LogicNodeData<EachNodeData>[], allNodes: LogicNode[], allEdges: LogicEdge[], subflowEndNodeId: string | undefined): void {
        // 初始化基本数据
        // console.log(this.type + '---循环---初始化逻辑流程节点：' + this.data.label);
        const currentData = allData.find(m => m.id === currentNodeId);
        if (currentData) {
            this.data = currentData;
            this.comment = this.getNodeComment(this.data.id, 0, allNodes, allEdges);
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
                    // 如果节点为和终结点相同，无需再初始化 , 循环分支节点的下一节点不能为当前循环节点
                    if (nextNode.data.id === subflowEndNodeId) {
                        this.isSubFlowEnd = true;
                        return;
                    }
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
                    // 如果当前节点的下一个节点为子分支所属节点(循环/条件) 则当前节点为子分支终点
                    if (nextNode.data.id === subflowEndNodeId) {
                        this.nextLogicNode = undefined;
                        this.isSubFlowEnd = true;
                        return;
                    }

                    // 设置开始节点的下一个节点
                    nextNode.initLogicFlow(nextNode.data.id, allData, allNodes, allEdges, subflowEndNodeId);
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
        strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
        // strCode = `// ${this.data.label}: 生成的代码-->`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        let eachVarName = '';
        let eachVarValue = '';
        const iVarName = this.data.count ? `i${this.data.count}` : `i`;
        switch (this.data.assignType) {
            case 'Dynamic':
                // eslint-disable-next-line no-case-declarations
                const eachVarParam = LogicGenerateUtil.getParamById(this.data.dynamicType, this.data.dynamicFieldId, logicData);
                eachVarName = LogicGenerateUtil.getVarNameById(this.data.dynamicType, this.data.dynamicFieldId, logicData);
                if (eachVarParam) {
                    if (eachVarParam.isArray) {
                        eachVarName += LogicGenerateUtil.PARAM_LIST_SUFFIX;
                    }
                    eachVarValue = `${eachVarName}.get(${iVarName})`;
                }
                break;
            case 'Static':
                eachVarName = this.data.staticValue;
                break;
            case 'Expression':
                eachVarName = this.data.expression;
                eachVarValue = `${eachVarName}.get(${iVarName})`;
                break;
        }

        const itemPath = this.data.refParamPath?.split('/');
        const startIndex = this.data.startIndex ? `${this.data.startIndex}` : '0';
        const endIndex = this.data.endIndex ? `${this.data.endIndex}` : `${eachVarName}.size()`;
        strCode = `for (int ${iVarName} = ${startIndex}; ${iVarName} < ${endIndex}; ${iVarName}++) {`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
        logicData.level = logicData.level + 1;

        // 使用表达式中的设置，生成循环体使用的当前变量的定义，例如：DepartmentQuery current_item = inInObject.getInObjectList().get(i);
        const variableId = this.data.refVariableId;
        const varType = this.getVarRealTypeNameByPath(itemPath, logicData);
        const varName = LogicGenerateUtil.getVarNameById('VARIABLE', variableId, logicData);
        strCode = `${varType} ${varName} = ${eachVarValue};`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        // 获取Each方法体
        if (this.eachStartLogicNode) {
            strCode = await this.eachStartLogicNode.generateCode(logicData);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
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
     * 根据选中循环列表对象的路径（inputRoot/xxxxxxx(主对象Id)/yyyyyy（属性Id））获取变量的实际类型
     *    入参路径格式：
     *    出参路径格式：
     */
    private getVarRealTypeNameByPath(itemPath: string[], logicData: LogicGenerateData): string {
        let itemParamId = '';
        let itemMainParamId = '';
        const itemType = this.getParamTypeNameByPath(itemPath);
        switch (itemType) {
            case 'INPUT':
            case 'OUTPUT': {
                if (itemPath.length >= 3) {
                    // 选中为二级列表对象，例如： inInObject.getInObjectList()，路径：inputRoot/xxxxxxx(主对象Id)/yyyyyy（属性Id）
                    itemMainParamId = itemPath[1];
                    itemParamId = itemPath[2];
                } else if (itemPath.length === 2) {
                    // 选中为一级列表对象，例如：inInObjectList，路径： inputRoot/xxxxxxx(对象Id)
                    itemParamId = itemPath[1];
                }
                break;
            }
            case 'VARIABLE': {
                if (itemPath.length >= 4) {
                    // 连接器选中为三级列表对象的特殊处理，例如：路径：variableRoot/connectorLogicNode/xxxxxxx(主对象Id)/yyyyyy（属性Id）
                    // 1. 逻辑调用连接器逻辑的场景：logicData.isConnectorLogic
                    // 2. 直接使用连接器节点的场景：itemMainParamId.startsWith('connectorLogicNode')
                    itemMainParamId = itemPath[2];
                    itemParamId = itemPath[3];
                    if (logicData.isConnectorLogic || itemMainParamId.startsWith('connectorLogicNode')) {
                        //
                    }
                } else if (itemPath.length === 3) {
                    // 选中为二级列表对象，例如： inInObject.getInObjectList()，路径：variableRoot/xxxxxxx(主对象Id)/yyyyyy（属性Id）
                    itemMainParamId = itemPath[1];
                    itemParamId = itemPath[2];
                } else if (itemPath.length === 2) {
                    // 选中为一级列表对象，例如：inInObjectList，路径： variableRoot/xxxxxxx(对象Id)
                    itemParamId = itemPath[1];
                }
                break;
            }
        }

        let mainAssign = '';
        let isMainDataField = false;
        if (itemMainParamId) {
            const mainParam = LogicGenerateUtil.getParamById(itemType, itemMainParamId, logicData);
            if (mainParam) {
                // 分页列表对象类型的特殊处理，通过data.rows进行判断
                isMainDataField = mainParam.name.startsWith('data');
                mainAssign = LogicGenerateUtil.getParamDataType('BACKEND', itemType, mainParam, logicData, undefined);
            }
        }
        const param = LogicGenerateUtil.getParamById(itemType, itemParamId, logicData);
        if (param) {
            // 分页列表对象类型的特殊处理，通过data.rows进行判断
            const isSubRowsField = param.name.startsWith('rows');
            if (isMainDataField && isSubRowsField) {
                return mainAssign;
            }
            return LogicGenerateUtil.getParamDataType('BACKEND', itemType, param, logicData, mainAssign);
        }
        return '';
    }

    /**
     * 根据选中循环列表对象的路径（inputRoot/xxxxxxx(主对象Id)/yyyyyy（属性Id））获取参数类型：INPUT、OUTPUT、VARIABLE
     */
    private getParamTypeNameByPath(itemPath: string[]): string {
        return itemPath[0] === 'inputRoot'
            ? 'INPUT'
            : itemPath[0] === 'outputRoot'
                ? 'OUTPUT'
                : 'VARIABLE';
    }
}
