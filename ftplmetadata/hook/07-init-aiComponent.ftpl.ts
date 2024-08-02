import {util} from '@flydiy/sandbox';
import {ConnectorNodeData, LogicGraphicNodeData, LogicNodeData} from "./entity/7.0/logic-graphic";
import {Api_6_0, ApiDefinition_6_0, InputParam_6_0, OutParam_6_0} from "./entity/6.0/logic-6.0";
import {ConnectorAINode_7_0, LogicInfo_7_0, LogicVariable_7_0} from "./entity/7.0/logic-7.0";
import {MainHandler} from "../handler.interface";

export function register() {
    return new InitAiComponent();
}

export class InitAiComponent extends MainHandler {


    in: {
        logicInfos: LogicInfo_7_0[],
        logicVariables: LogicVariable_7_0[],
    }

    out = {
        aicompoments: undefined
    };

    init(MD: any) {
        this.in = {
            logicInfos: MD.logicInfos as LogicInfo_7_0[],
            logicVariables: MD.logicVariables as LogicVariable_7_0[],
        }
    }

    async action() {

        const logicInfos: LogicInfo_7_0[] = this.in.logicInfos;
        const logicVariables: LogicVariable_7_0[] = this.in.logicVariables;

        let aINodesAll: ConnectorAINode_7_0[] = [];

        //根据类名分类
        const map: Map<string, LogicInfo_7_0[]> = new Map();
        for (const logic of logicInfos) {
            if (logic.mainType === 'BACKEND') {
                const capClassName = util.capFirst(logic.className);
                let logicArray = map.get(capClassName);
                if (logicArray == null) {
                    logicArray = [];
                }
                logicArray.push(logic);
                map.set(capClassName, logicArray);
            }
        }
        // const keyList: string[] = [];
        // map.forEach((value: LogicInfo_7_0[], key: string) => {
        //     keyList.push(key + '==' + value.map(m => m.code).join(', '));
        // });
        // console.log(`=====logic map: ${keyList.join(', ')}`);

        // 处理元数据，生成：逻辑基本信息、出入参信息、逻辑执行服务、逻辑Sql模型数据
        let value: string[] = Array.from(map.keys());
        for (const logicClassName of value) {
            const logicArray: LogicInfo_7_0[] = map.get(logicClassName);
            const api = new Api_6_0();
            api.workTenantId = 'default';
            api.className = logicClassName;
            api.moduleType = logicArray[0].moduleType; // 类型 ENTITY DTO SQL

            // 设置API接口方法的基本信息、出入参、逻辑图形化中的节点数据
            for (let logic of logicArray) {
                const apiDefinition = new ApiDefinition_6_0();
                apiDefinition.exposeApi = logic.isPublic;

                // 逻辑图形化中的节点数据：actionNodes、sqlNodes
                if (logic.metadata) {
                    const metadata = logic.metadata;

                    // 获取逻辑中的所有连接器节点，包括：节点所使用的模型Id（refObjId）及接口方法Id（refFunId）
                    const aINodes: ConnectorAINode_7_0[] = [];
                    const aIData = this.getAllNodeDataByNodeType<ConnectorNodeData>('AiLogicNode', metadata.nodes);
                    aIData.map(m => {
                        const aiNode = new ConnectorAINode_7_0();
                        aiNode.logicId = logic.id;
                        aiNode.logicCode = logic.code;
                        aiNode.logicName = logic.name;
                        aiNode.logicClassName = logic.className;
                        aiNode.name = m.methodName;
                        aiNode.className = util.capFirst(logic.className) + 'ConnectorAI';
                        aiNode.refType = m.refType ? m.refType : 'Sql';
                        aiNode.connectorId = m.connectorId;
                        aiNode.displayName = m.displayName;
                        aiNode.requestType = m.requestType;
                        aiNode.url = m.url;
                        aiNode.baseUrl = m.baseUrl;
                        const outputParams: OutParam_6_0[] = [];
                        const inputParams: InputParam_6_0[] = [];
                        for (const connectorParam of m.rows) {
                            var logicVariableINPUT = logicVariables.filter(m => m.id === connectorParam.varFieldId && m.refParamType === 'INPUT');
                            if (logicVariableINPUT.length > 0) {
                                const inputParam = new InputParam_6_0();
                                var logicVariable70 = logicVariableINPUT[0];
                                inputParam.propertyName = logicVariable70.name
                                inputParam.propertyType = logicVariable70.dataDomainId
                                inputParam.array = logicVariable70.isArray == "1" ? true : false;
                                inputParam.propertyDisplayName = logicVariable70.displayName;
                                inputParams.push(inputParam);
                            }
                        }

                        var logicVariableOUTPUT = logicVariables.filter(aa => aa.id === m.returnVarId && aa.refParamType === 'OUTPUT');
                        if (logicVariableOUTPUT.length > 0) {
                            const outputParam = new OutParam_6_0();
                            var logicVariable70 = logicVariableOUTPUT[0];
                            outputParam.propertyName = logicVariable70.name
                            outputParam.propertyType = logicVariable70.dataDomainId
                            outputParam.array = logicVariable70.isArray == "1" ? true : false;
                            outputParam.propertyDisplayName = logicVariable70.displayName;
                            outputParams.push(outputParam);
                        }

                        aiNode.inputParams = inputParams;
                        aiNode.outParams = outputParams;

                        aINodes.push(aiNode);
                    });

                    apiDefinition.aINodes = aINodes;
                    //合并
                    aINodesAll = aINodesAll.concat(aINodes);
                }

            }

        }
        //去重
        const connectormap: Map<string, ConnectorAINode_7_0> = new Map();
        let aiFinal: ConnectorAINode_7_0[] = [];
        for (let i = 0; i < aINodesAll.length; i++) {
            if (connectormap.has(aINodesAll[i].name)) {  // 如果有该key值
                connectormap.set(aINodesAll[i].name, aINodesAll[i]);
            } else {
                connectormap.set(aINodesAll[i].name, aINodesAll[i]);   // 如果没有该key值
                aiFinal.push(aINodesAll[i]);
            }
        }

        this.out.aicompoments = aiFinal;
    }


    /**
     * 获取执行方法的所有节点数据
     *
     */
    private getAllNodeDataByNodeType<T>(nodeType: string, graphicNodes: LogicGraphicNodeData[]): LogicNodeData<T>[] {
        return graphicNodes
            .filter(m => m.type === nodeType)
            .map(m => {
                return m.data as LogicNodeData<T>;
            });
    }

}
