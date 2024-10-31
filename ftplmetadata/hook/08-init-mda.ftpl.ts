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
        projectInfo: any,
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
            projectInfo: MD.projectInfo,
            computeRuleList: MD.computeRuleList,
            submitRuleList: MD.submitRuleList,
            requiredRuleList: MD.requiredRuleList,
        }
    }

    async action() {

        // 基础包名
        let basePackage = this.in.projectInfo.basePackage;
        // 实体包名
        let poPackage = this.in.projectInfo.basePackage + ".auto.pojo.po";
        // Dao包名
        let daoPackage = this.in.projectInfo.basePackage + ".auto.dao";
        // 基础Service包名
        let basicsServicePackage = this.in.projectInfo.basePackage + ".auto.service.basics";

        // 模型+模型字段
        let models: Model[] = [];
        let modelRules: ModelRule[] = [];
        if (this.in.tables) {
            for (let i = 0; i < this.in.tables.length; i++) {
                let table = this.in.tables[i];

                let model: Model = new Model();
                model.modelCode = table.code;
                model.modelName = table.displayName;
                model.tableName = table.name;
                model.enableTreeStructure = table.modelConfig.enableTreeStructure;
                model.enableLogicDelete = table.modelConfig.enableLogicDelete;

                let modelFields: ModelField[] = [];

                if (table.modelFields) {
                    for (let i = 0; i < table.modelFields.length; i++) {
                        let field = table.modelFields[i];

                        let modelField: ModelField = new ModelField();
                        modelField.bizType = field.bizType;
                        modelField.fieldType = field.fieldType;
                        modelField.fieldName = field.fieldName;
                        modelField.columnName = field.columnName;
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

        // 获取计算规则、提交规则和必填规则列表，若不存在则使用默认值
        const computeRuleList = this.in.computeRuleList || [Compute_Rule_V2];
        const submitRuleList = this.in.submitRuleList || [Submit_Rule_V2];
        const requiredRuleList = this.in.requiredRuleList || [Required_Rule_V2];

        // 检查 models 是否存在且长度大于0
        if (models.length > 0) {
            // 遍历每个模型
            for (let model of models) {
                let modelRule: ModelRule = new ModelRule();

                // 从 computeRuleList 过滤出与当前模型编码匹配的计算规则
                let computedRules = computeRuleList.filter(computeRule => model.modelCode === computeRule.refModelCode);

                // 从 requiredRuleList 过滤出包含当前模型编码的必填规则
                let requiredRules = requiredRuleList.filter(requiredRule =>
                    toArray(requiredRule.refModelCodes).includes(model.modelCode)
                );

                // 从 submitRuleList 过滤出与当前模型编码匹配的提交检查规则
                let submitCheckRules = submitRuleList.filter(submitCheckRule => model.modelCode === submitCheckRule.refModelCode);

                // 如果三个规则都为空，则跳过当前模型
                if (computedRules.length === 0 && requiredRules.length === 0 && submitCheckRules.length === 0) {
                    continue;
                }

                // 设置模型规则的模型代码
                modelRule.modelCode = model.modelCode;
                // 仅在对应的规则数组不为空时赋值
                // if (computeRule.length > 0) {
                modelRule.computedRules = computedRules; // 赋值计算规则
                // }
                // if (requiredRule.length > 0) {
                modelRule.requiredRules = requiredRules; // 赋值必填规则
                // }
                // if (submitRule.length > 0) {
                modelRule.submitCheckRules = submitCheckRules; // 赋值提交检查规则
                // }

                // 将组装好的模型规则添加到模型规则列表中
                modelRules.push(modelRule);
            }

        }

        // 将逗号分隔的字符串转换为数组的辅助函数
        function toArray(str: string): string[] {
            return str ? str.split(',') : [];  // 若字符串存在则分割为数组，否则返回空数组
        }

        this.out.mda = {
            "models": models,
            "basePackage": basePackage,
            "poPackage": poPackage,
            "daoPackage": daoPackage,
            "basicsServicePackage": basicsServicePackage,
            "modelRules": modelRules
        };
    }

}
