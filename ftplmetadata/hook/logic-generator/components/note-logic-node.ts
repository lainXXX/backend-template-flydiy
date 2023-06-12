import { StringBuilder } from '../base/string-builder';
import { NoteLogicNodeData } from '../interface';
import { LogicGenerateData, LogicNode, LogicEdge } from '../logic-node';
import { LogicManagerUtil } from '../logic-manager';

export class NoteLogicNode extends LogicNode<NoteLogicNodeData> {
  /**
   * 逻辑节点生成代码
   */
  async generateCode(logicData: LogicGenerateData): Promise<string> {
    // 定义方法的所有变量，以便方法体使用
    let strCode = '';
    const ownCode = new StringBuilder();
    strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
    // strCode = `// ${this.data.label}: 生成的代码`;
    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
    // 处理属性对象
    const { type, content } = this.data;
    const flag = type === 'doc';
    const codeStr = flag ? `/**\r\n` : '//';
    LogicManagerUtil.appendWithSpace(flag ? 4 : 0 + logicData.level, ownCode, codeStr, false);

    const codeBody = ` ${content}\r\n` || '';
    LogicManagerUtil.appendWithSpace(flag ? 4 : 0 + logicData.level, ownCode, codeBody, false);

    const codeEnd = type === 'doc' ? `*/` : '';
    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, codeEnd, true);

    // 执行下一节点
    let nextNodeCode = '';
    if (this.nextLogicNode) {
      nextNodeCode = await this.nextLogicNode.generateCode(logicData);
      LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
    }

    return ownCode.toString();
  }
}
