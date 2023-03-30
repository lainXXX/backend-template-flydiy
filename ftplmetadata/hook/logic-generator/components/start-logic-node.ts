import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {LogicOutputParamVO, LogicParamBase, LogicVariableVO} from '../logic-vo';
import {LogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

export type StartNodeData = LogicNodeData

export class StartLogicNode extends LogicNode<StartNodeData> {
    /**
     * 逻辑节点生成代码
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        // 定义方法的所有变量，以便方法体使用
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (`// ${this.data.label}: 生成的代码-->`);
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
        // 生成所有的中间变量定义
        // logicData.variables.forEach(m => {
        //   const varCode = LogicGenerateUtil.getLogicParamDefinition(this.logicType, 'VARIABLE', m, logicData);
        //   ownCode.append(`// 变量定义：${m.displayName}` + LogicGenerateUtil.BREAK_LINE);
        //   ownCode.append(varCode + LogicGenerateUtil.BREAK_LINE);
        // });

        // 生成所有的出参定义（只生成基础类型）
        const outParams = logicData.outputParams;
        outParams.forEach(outParam => {
            const varCode = this.getOutputParamDefinition(this.logicType, 'OUTPUT', outParam, logicData);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, varCode, true);
        });

        let nextNodeCode = '';
        if (this.nextLogicNode) {
            nextNodeCode = await this.nextLogicNode.generateCode(logicData);
            LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
        }
        return ownCode.toString();
    }

    /**
     * 根据前后端的不同，生成对象定义数据
     * 1.  如果传入主对象：variableVO
     *    生成规则：mainVar.setXXX(mainAssign.getYYY())，XXX表示变量子对象的属性、YYY表示赋值子对象的属性
     * 2.  如果不传入主对象：logicData
     *    生成规则：mainVar = mainAssign
     * @param logicType  逻辑类型：BACKEND、FRONTEND
     * @param paramType  变量类型：INPUT、OUTPUT、VARIABLE
     * @param param 参数对象
     * @param logicData 逻辑定义数据，包括：出入参、变量、Sql模型等数据
     */
    getOutputParamDefinition(logicType: string, paramType: string, param: LogicOutputParamVO, logicData: LogicGenerateData): string {
        let varCode = '';
        // const param = LogicGenerateUtil.getParamById(paramType, paramId, logicData);
        if (!param) {
            return '';
        }
        // const varName = LogicGenerateUtil.getVarNameById(paramType, paramId, logicData);
        const varName = LogicManagerUtil.getVarNameByParam(paramType, param);
        let varRealType = LogicGenerateUtil.getParamDataType(logicType, paramType, param, logicData, undefined);
        if (param.isArray && param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
            varCode = `List<${varRealType}> ${varName}es = new ArrayList<>();`;
        } else if (param.isArray) {
            varCode = `List<${varRealType}> ${varName}es = new ArrayList<>();`;
        } else if (param.dataDomainId === LogicManagerUtil.DATA_DOMAIN_OBJECT) {
            // 分页查询接口特殊处理：返回值对象的特殊包装类处理：PageData<>
            const isPaginatedApi = LogicGenerateUtil.DEFAULT_PAGE_TYPE.includes(logicData.apiType);
            if (isPaginatedApi && paramType === 'OUTPUT') {
                // 如果为分页查询，为分页的包装类
                varRealType = `PageData<${varRealType}>`;
            }
            varCode = `${varRealType} ${varName} = new ${varRealType}();`;
        } else {
            varCode = `${varRealType} ${varName} = null;`;
        }
        return varCode;
    }
}
