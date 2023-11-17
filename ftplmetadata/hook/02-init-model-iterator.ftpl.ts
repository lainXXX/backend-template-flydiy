import {Model_7_0, ModelColumn_7_0, ModelIndex_7_0, ModelSysColumn_7_0} from "./entity/7.0/model-7.0";
import {Iterator, IteratorItem, MainIteratorHandler} from "../handler.interface";
import {FieldSys_6_0} from "./entity/6.0/model-6.0";
import {Project_7_0} from "./entity/7.0/project-7.0";


export function register() {
    return new InitModelIterator();
}

export class InitModelIterator extends MainIteratorHandler<Model_7_0, any, ModelOption> {


    in : {
         models: Model_7_0[] ,
         modelColumns: ModelColumn_7_0[],
        modelIndexs:  ModelIndex_7_0[] ,
        modelSysColumns:  ModelSysColumn_7_0[] ,
        project : Project_7_0 ,
    }

    out = {
        tables: [],
        fieldSysList: [],
    };

    init(MD: any){
        this.in = {
            models: MD.models as Model_7_0[] ,
            modelColumns: MD.modelColumns as ModelColumn_7_0[],
            modelIndexs: (MD.modelIndexs ? MD.modelIndexs : []) as ModelIndex_7_0[] ,
            modelSysColumns: MD.modelSysColumns as ModelSysColumn_7_0[] ,
            project : MD.project[0] as Project_7_0,
        }
    }

    prepare(): Iterator<Model_7_0, any, ModelOption> {

        const models: Model_7_0[] = this.in.models;
        const modelColumns: ModelColumn_7_0[] = this.in.modelColumns;
        const modelIndexs: ModelIndex_7_0[] = this.in.modelIndexs;
        const project: Project_7_0 = this.in.project;

        const options:ModelOption = {
            models:models,
            modelColumns:modelColumns,
            modelIndexs:modelIndexs,
            project:project,
        }

        const itemList = models.map((m)=>{
            return new IteratorItem(m);
        })

        return new Iterator(itemList, options);
    }


    async action(): Promise<void> {
        const modelSysColumns: ModelSysColumn_7_0[] = this.in.modelSysColumns;

        const fieldSysList: FieldSys_6_0[] = [];

        if (modelSysColumns != null && modelSysColumns.length > 0) {

            for (let modelSysColumn of modelSysColumns) {
                const fieldSys: FieldSys_6_0 = new FieldSys_6_0();
                fieldSys.id = modelSysColumn.id;
                fieldSys.bizType = modelSysColumn.bizType;
                fieldSys.columnDisplayName = modelSysColumn.displayName;
                fieldSys.propertyName = modelSysColumn.fieldName;
                fieldSys.dataDomainId = modelSysColumn.dataDomainId;
                fieldSysList.push(fieldSys);
            }
        }

        this.out.fieldSysList = fieldSysList;

    }
}

export class ModelOption{
    models: Model_7_0[];
    modelColumns: ModelColumn_7_0[];
    modelIndexs: ModelIndex_7_0[];
    project: Project_7_0;
}
