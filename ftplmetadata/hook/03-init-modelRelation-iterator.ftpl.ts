import {Model_7_0, ModelColumn_7_0, ModelIndex_7_0} from "./entity/7.0/model-7.0";
import {Iterator, IteratorItem, MainIteratorHandler} from "../handler.interface";


export function register() {
    return new InitModelRelationIterator();
}

export class InitModelRelationIterator extends MainIteratorHandler<Model_7_0, any, ModelRelationOption> {


    in: {
        models: Model_7_0[],
        modelColumns: ModelColumn_7_0[],
        modelIndexs: ModelIndex_7_0[],
    }

    out = {
        tableRelations: [],
    };

    init(MD: any) {
        this.in = {
            models: MD.models as Model_7_0[],
            modelColumns: MD.modelColumns as ModelColumn_7_0[],
            modelIndexs: (MD.modelIndexs ? MD.modelIndexs : []) as ModelIndex_7_0[],
        }
    }

    prepare(): Iterator<Model_7_0, any, ModelRelationOption> {

        const models: Model_7_0[] = this.in.models;
        const modelColumns: ModelColumn_7_0[] = this.in.modelColumns;
        const modeIndexs: ModelIndex_7_0[] = this.in.modelIndexs;

        const options: ModelRelationOption = {
            models: models,
            modelColumns: modelColumns,
            modelIndexs: modeIndexs,
        }

        const itemList = models.map((m) => {
            return new IteratorItem(m);
        })

        return new Iterator(itemList, options);
    }
}

export class ModelRelationOption {
    models: Model_7_0[];
    modelColumns: ModelColumn_7_0[];
    modelIndexs: ModelIndex_7_0[];
}
