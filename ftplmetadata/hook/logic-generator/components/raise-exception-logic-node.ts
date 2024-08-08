import {StringBuilder} from '../base/string-builder';
import {RaiseExceptionLogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

/**
 * 抛出异常节点生成代码
 */
export class RaiseExceptionLogicNode extends LogicNode<RaiseExceptionLogicNodeData> {
    /**
     * 消息通知组件生成代码
     */
    async generateCode(logicData: LogicGenerateData): Promise<string> {
        // 定义方法的所有变量，以便方法体使用
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
        // strCode = `// ${this.data.label}: 生成的代码`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
        // 处理属性对象
        if (this.data.type === 'common' && this.data.content) {
            // const codeStr = `throw new CommonException(CommonExceptionEnum.UNKNOWN_ERROR, "", new Object[]{"${this.data.content}"});`; 整改
            const codeStr = `throw new CommonException(CommonExceptionEnum.UNKNOWN_ERROR, "${this.data.content}");`;
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, codeStr, true);
        } else if (this.data.type === 'validator' && this.data.content) {
            const codeStr = `throw new ValidatorException(ValidatorExceptionEnum.PARAMETER_ERROR, "", new Object[]{"${this.data.content}"});`;
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, codeStr, true);
        }

        // 执行下一节点
        let nextNodeCode = '';
        if (this.nextLogicNode) {
            nextNodeCode = await this.nextLogicNode.generateCode(logicData);
            LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
        }

        return ownCode.toString();
    }
}
