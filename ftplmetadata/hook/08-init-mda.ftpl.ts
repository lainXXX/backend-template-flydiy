import {util} from '@flydiy/sandbox';
import {Model, ModelField, ModelRule} from "./entity/8.0/mda-8.0";
import {MainHandler} from "../handler.interface";
import {Compute_Rule_V2, Required_Rule_V2, Submit_Rule_V2} from "./entity/8.0/model-8.0";

export function register() {
    return new InitMdaComponent();
}

export class InitMdaComponent extends MainHandler {

    in: {
        tables: any,
        computeRuleList: any,
        submitRuleList: any,
        requiredRuleList: any,
    }

    out = {
        mda: undefined,
    };

    init(MD: any) {
        this.in = {
            tables: MD.tables,
            computeRuleList: MD.computeRuleList,
            submitRuleList: MD.submitRuleList,
            requiredRuleList: MD.requiredRuleList,
        }
    }

    async action() {
        // 模型+模型字段
        let models: Model[] = [];

        if (this.in.tables) {
            for (let i = 0; i < this.in.tables.length; i++) {
                let table = this.in.tables[i];

                let model: Model = new Model();
                model.modelCode = table.code;
                model.modelName = table.displayName;
                model.enableTreeStructure = table.modelConfig.enableTreeStructure;

                let modelFields: ModelField[] = [];

                if (table.modelFields) {
                    for (let i = 0; i < table.modelFields.length; i++) {
                        let field = table.modelFields[i];

                        let modelField: ModelField = new ModelField();
                        modelField.bizType = field.bizType;
                        modelField.fieldType = field.fieldType;
                        modelField.fieldName = field.fieldName;
                        modelField.displayName = field.displayName;
                        modelField.isSys = field.isSys;
                        modelField.length = field.length;
                        modelField.precision = field.precision;
                        modelField.nullable = field.nullable;
                        modelField.precision = field.precision;
                        modelField.defaultValue = field.defaultValue;
                        modelField.refModelCode = field.refModelCode;
                        modelField.refModelFieldName = field.refModelFieldName;
                        modelField.refCount = field.refCount;

                        modelFields.push(modelField);
                    }

                }
                model.modelFields = modelFields;

                models.push(model);
            }
        }

        // 初始化 modelRules 数组
        // let modelRules = [];
        let modelRules: ModelRule[] = [];
        // 检查 computeRuleList、submitRuleList 和 requiredRuleList 是否存在
        const computeRuleList = this.in.computeRuleList || [Compute_Rule_V2];
        const submitRuleList = this.in.submitRuleList || [Submit_Rule_V2];
        const requiredRuleList = this.in.requiredRuleList || [Required_Rule_V2];
        debugger
        // 模型规则 计算规则
        for (let computeRule of computeRuleList) {
            let modelRule = {
                modelCode: computeRule.refModelCode,
                required: [], // 初始化 required 数组
                submitCheck: [], // 初始化 submitCheck 数组
                compute: [] // 初始化 compute 数组
            };

            // 填充 compute 数组
            modelRule.compute.push({
                id: computeRule.id,
                refModelId: computeRule.refModelId,
                refModelCode: computeRule.refModelCode,
                refModelFieldId: computeRule.refModelFieldId,
                refModelFieldName: computeRule.refModelFieldName,
                formula: computeRule.formula,
                formulaShow: computeRule.formulaShow
            });

            // 从 submitRuleList 中查找对应的 submitCheck
            for (let submitRule of submitRuleList) {
                if (submitRule.refModelCode === computeRule.refModelCode) {
                    modelRule.submitCheck.push({
                        id: submitRule.id,
                        refModelId: submitRule.refModelId,
                        refModelCode: submitRule.refModelCode,
                        refModelFieldId: submitRule.refModelFieldId,
                        refModelFieldName: submitRule.refModelFieldName,
                        rule_json: submitRule.ruleJson
                    });
                }
            }

            // 从 requiredRuleList 中查找对应的 required
            for (let requiredRule of requiredRuleList) {
                if (requiredRule.refModelCodes === computeRule.refModelCode) {
                    modelRule.required.push({
                        id: requiredRule.id,
                        refModelId: requiredRule.refModelId,
                        refModelCode: requiredRule.refModelCodes,
                        refModelFieldId: requiredRule.refModelFieldId,
                        logicOperator: requiredRule.logicOperator,
                        refModelFieldName: requiredRule.refModelFieldName,
                        condition_expression: requiredRule.conditionExpression,
                        action_expression: requiredRule.actionExpression,
                    });
                }
            }

            modelRules.push(modelRule); // 将 modelRule 添加到 modelRules 数组中
        }


        this.out.mda = {
            "models": models,
            "modelRules": modelRules
        };
        debugger
    }


}
