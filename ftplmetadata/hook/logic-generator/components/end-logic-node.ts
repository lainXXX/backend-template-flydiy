import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {LogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

export type EndNodeData = LogicNodeData

export class EndLogicNode extends LogicNode<EndNodeData> {
    /**
     * 逻辑节点生成代码
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        // 定义方法的所有变量，以便方法体使用
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (`// ${this.data.label}: 生成的代码-->`);
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        // 获取返回值的变量名称
        const returnObj = logicData.outputParams.find(m => m.name !== 'message' && m.name !== 'statusCode');
        if (returnObj) {
            const resultVarName = LogicGenerateUtil.getVarNameById('OUTPUT', returnObj.id, logicData);
            if (returnObj.isArray) {
                strCode = (`return ${resultVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX};`);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, false);
            } else {
                strCode = (`return ${resultVarName};`);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, false);
            }
        }

        return ownCode.toString();
    }
}
