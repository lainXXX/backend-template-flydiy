import {util} from '@flydiy/sandbox';
import {Model, ModelField} from "./entity/8.0/mda-8.0";
import {MainHandler} from "../handler.interface";

export function register() {
    return new InitMdaComponent();
}

export class InitMdaComponent extends MainHandler {

    in: {
        tables: any,
        projectInfo: any,
    }

    out = {
        mda: undefined,
    };

    init(MD: any) {
        this.in = {
            tables: MD.tables,
            projectInfo: MD.projectInfo,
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
        if (this.in.tables) {
            for (let i = 0; i < this.in.tables.length; i++) {
                let table  = this.in.tables[i];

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

        this.out.mda = {
            "models": models,
            "basePackage": basePackage,
            "poPackage": poPackage,
            "daoPackage": daoPackage,
            "basicsServicePackage": basicsServicePackage
        };
    }


}
