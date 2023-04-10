import {StringBuilder} from '../base/string-builder';
import {LogicGenerateUtil} from '../base/logic-generate-util';
import {LogicParamBase, LogicSqlParamVO, LogicVariableVO} from '../logic-vo';
import {SqlNodeData} from '../interface';
import {LogicGenerateData, LogicNode} from '../logic-node';
import {LogicManagerUtil} from '../logic-manager';

export class SqlLogicNode extends LogicNode<SqlNodeData> {
    /**
     * 逻辑节点生成代码
     */
    public override async generateCode(logicData: LogicGenerateData): Promise<string> {
        // 定义方法的所有变量，以便方法体使用
        let strCode = '';
        const ownCode = new StringBuilder();
        strCode = (`// ${this.data.label}: 生成的代码-->`);
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        // 入参变量的定义
        const upperClassName = LogicManagerUtil.toUpperFirstCase(logicData.className);
        const varObjectType = upperClassName + LogicManagerUtil.toUpperFirstCase(this.data.name);
        const varName = LogicManagerUtil.toLowerFirstCase(this.data.name);
        const serviceName = LogicManagerUtil.toLowerFirstCase(`${upperClassName}SqlMapper`);
        const inUpperParamType = `${varObjectType}Query`;
        const inLowerParamName = `${varName}SqlQuery`;
        strCode = (`${inUpperParamType} ${inLowerParamName} = new ${inUpperParamType}();`);
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        // 入参处理
        const isInIterator = LogicManagerUtil.isIterable(this.data.inputParams);
        if (isInIterator) {
            // 入参映射：xxxQuery.setYYY(expression);
            for (const inputParam of this.data.inputParams) {
                const sqlParam = LogicGenerateUtil.getParamById<LogicSqlParamVO>(inputParam.varType, inputParam.varFieldId, logicData);
                const varFieldName = sqlParam?.name;
                const upperVarName = varFieldName ? LogicManagerUtil.toUpperFirstCase(varFieldName) : '';
                const assignValue = LogicGenerateUtil.getAssignValue(inputParam, logicData);
                strCode = (`${inLowerParamName}.set${upperVarName}(${assignValue});`);
                LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);
            }
        }

        // 出参处理
        let returnRealType = '';
        const isOutIterator = LogicManagerUtil.isIterable(this.data.outputParams);
        if (isOutIterator) {
            if (logicData.apiType === 'SEARCH') {
                // 如果为分页查询，为分页的包装类
                returnRealType = LogicManagerUtil.toUpperFirstCase(`PageData<${varObjectType}PageListDO>`);
            } else if (logicData.apiType === 'FINDONE_BY_PARAM') {
                // 如果为单条查询，为列表类型
                returnRealType = LogicManagerUtil.toUpperFirstCase(`${varObjectType}DO`);
            } else {
                returnRealType = LogicManagerUtil.toUpperFirstCase(`List<${varObjectType}DO>`);
            }
        }

        // 调用SqlMapper的方法：XxxSqlDO xxxSqlDO = logicCodeMapper.xxx(xxxSqlQuery); 其中xxx为Sql模型编码
        strCode = (`${returnRealType} ${varName}SqlDO = ${serviceName}.${varName}(${inLowerParamName});`);
        LogicManagerUtil.appendWithSpace(logicData.level, ownCode, strCode, true);

        let nextNodeCode = '';
        if (this.nextLogicNode) {
            nextNodeCode = await this.nextLogicNode.generateCode(logicData);
            LogicManagerUtil.appendWithSpace(0, ownCode, nextNodeCode, false);
        }
        return ownCode.toString();
    }
}
