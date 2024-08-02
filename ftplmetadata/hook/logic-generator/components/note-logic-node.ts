import {StringBuilder} from '../base/string-builder';
import {NoteLogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

/**
 * 注释节点生成代码，未使用该实现方法generateCode
 *  生成代码实际在基类（LogicNode<NoteLogicNodeData>）下的方法：getNodeComment
 */
export class NoteLogicNode extends LogicNode<NoteLogicNodeData> {
    /**
     * 覆写生成代码方法
     */
    async generateCode(logicData: LogicGenerateData): Promise<string> {
        // 定义方法的所有变量，以便方法体使用
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
        // strCode = `// ${this.data.label}: 生成的代码`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
        // 处理属性对象
        const {type, content} = this.data;
        const flag = type === 'doc';
        if (flag) {
            const ctx = LogicManagerUtil.SPACE_CHAR.repeat(5) + `${content}`.replace('\n', '\n' + LogicManagerUtil.SPACE_CHAR.repeat(5));
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `/** \r\n`, false);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, ctx, true);
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, LogicManagerUtil.SPACE_CHAR.repeat(4) + `*/`, false);
        } else {
            LogicManagerUtil.appendWithSpace(logicData.level, ownCode, `// ${content}`.replace('\n', ' '), false);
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
