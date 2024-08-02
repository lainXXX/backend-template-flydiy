import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {ExportNodeData} from '../interface';
import {LogicGenerateData, LogicNode, LogicEdge} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

/**
 * 调用逻辑组件生成代码
 *    实例代码：
 *     excelTemplate.exportExcel(response, "导出", outDataes, null, null, Model1ListLogicVO.class);
 */
export class ExportLogicNode extends LogicNode<ExportNodeData> {
    /**
     * 覆写生成代码方法
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (this.comment ? this.comment : `// ${this.data.label}: 生成的代码`);
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
        // 根据设置的返回值变量，生成相应的方法调用代码
        const exportParam = LogicGenerateUtil.getParamById(this.data.refParamType, this.data.refParamId, logicData);
        if (exportParam) {
            const returnRealType = LogicGenerateUtil.getParamDataType(this.logicType, this.data.refParamType, exportParam, logicData, undefined);
            const returnVarName = LogicGenerateUtil.getVarNameById(this.data.refParamType, exportParam.id, logicData);
            if (logicData.apiType === LogicGenerateUtil.DEFAULT_EXPORT_TYPE) {
                // 表头
                let inputName = '';
                logicData.inputParams.forEach(m => {
                    const lowerPropertyName = LogicManagerUtil.PARAM_INPUT_PREFIX + LogicManagerUtil.toUpperFirstCase(m.name);
                    if (m.isArray) {
                        inputName = lowerPropertyName + LogicGenerateUtil.PARAM_LIST_SUFFIX;
                    } else {
                        inputName = lowerPropertyName;
                    }
                });
                // 表头  api类型为导出走特殊的导出，如果入参没有，将不配置表头
                if (inputName) {
                    inputName = inputName + '.getTitleList(), ';
                }
                strCode = `excelTemplate.exportExcel(response, "导出Excel文件", ${inputName}${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}, ${returnRealType}.class, excelDataHandler);`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
            } else {
                strCode = `excelTemplate.exportExcel(response, "导出Excel文件", ${returnVarName + LogicGenerateUtil.PARAM_LIST_SUFFIX}, ${returnRealType}.class);`;
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
                if (logicData.outputParams.length > 0) {
                    LogicManagerUtil.appendWithSpace(logicData.level, ownCode, 'return null;', true);
                }
            }
        }

        // 执行下一个节点
        /* let nextNodeCode = '';
        if (this.nextLogicNode) {
          nextNodeCode = await this.nextLogicNode.generateCode(logicData);
          LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
        } */
        return ownCode.toString();
    }
}
