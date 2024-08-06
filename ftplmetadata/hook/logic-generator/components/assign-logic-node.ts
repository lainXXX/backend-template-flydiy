import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {AssignLogicNodeData} from '../interface';
import {LogicGenerateData, LogicNode} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

/**
 * 赋值组件生成代码
 *    实例代码：
 *    List<String> batchSave(SaveForm form) {
 *      SavePO po = new SavePO();
 *      po.setId(form.getId());
 *      po.setName(form.getName());
 *      result po;
 *    }
 */
export class AssignLogicNode extends LogicNode<AssignLogicNodeData> {
    /**
     * 覆写生成代码方法
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
        // strCode = `// ${this.data.label}: 生成的代码-->`;
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        const isIterator = LogicManagerUtil.isIterable(this.data.rows);
        if (isIterator) {
            LogicGenerateUtil.assignNestVarList(this.logicType, ownCode, this.data.rows, logicData, undefined, 2, undefined, 'ASSIGN', 0);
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
