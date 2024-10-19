import {Iterator, IteratorItem, MainIteratorHandler} from "../handler.interface";
import {BasicConfig, Project} from "./entity/project";
import {
    Model_Config_V2,
    Model_Field_Type_Mapping_V2,
    Model_Field_V2,
    Model_V2,
    ModelIndex_V2, Required_Rule_V2
} from "./entity/8.0/model-8.0";


export function register() {
    return new InitModelIterator();
}

export class InitModelIterator extends MainIteratorHandler<Model_V2, any, ModelOption> {


    in: {
        modelFieldTypeMappingList: Model_Field_Type_Mapping_V2[],
        modelList: Model_V2[],
        modelConfigList: Model_Config_V2[],
        modelFieldList: Model_Field_V2[],
        modelIndexList: ModelIndex_V2[],
        requiredRuleList: Required_Rule_V2[],
        project: Project,
        basicConfigs: BasicConfig[],
        sysModelFieldList: Model_Field_V2[]
    }

    out = {
        tables: [],
        fieldSysList: [],
    };

    init(MD: any) {
        this.in = {
            modelFieldTypeMappingList: MD.modelFieldTypeMappingList as Model_Field_Type_Mapping_V2[],
            modelList: MD.modelList as Model_V2[],
            modelConfigList: MD.modelConfigList as Model_Config_V2[],
            modelFieldList: MD.modelFieldList as Model_Field_V2[],
            modelIndexList: MD.modelIndexList as ModelIndex_V2[],
            requiredRuleList: MD.requiredRuleList as Required_Rule_V2[],
            project: MD.project[0] as Project,
            basicConfigs: MD.basicConfigs as BasicConfig[],
            sysModelFieldList: MD.sysModelFieldList as Model_Field_V2[]
        }
    }

    prepare(): Iterator<Model_V2, any, ModelOption> {

        const modelFieldTypeMappingList: Model_Field_Type_Mapping_V2[] = this.in.modelFieldTypeMappingList;
        const modelList: Model_V2[] = this.in.modelList;
        const modelConfigList: Model_Config_V2[] = this.in.modelConfigList;
        const modelFieldList: Model_Field_V2[] = this.in.modelFieldList;
        const modelIndexList: ModelIndex_V2[] = this.in.modelIndexList;
        const requiredRuleList: Required_Rule_V2[] = this.in.requiredRuleList;
        const project: Project = this.in.project;
        const basicConfigs: BasicConfig[] = this.in.basicConfigs;
        const sysModelFieldList: Model_Field_V2[] = this.in.sysModelFieldList;

        const options: ModelOption = {
            modelFieldTypeMappingList: modelFieldTypeMappingList,
            modelList: modelList,
            modelConfigList: modelConfigList,
            modelFieldList: modelFieldList,
            modelIndexList: modelIndexList,
            requiredRuleList: requiredRuleList,
            project: project,
            basicConfigs: basicConfigs,
            sysModelFieldList: sysModelFieldList
        }

        const itemList = modelList.map((m) => {
            return new IteratorItem(m);
        })

        return new Iterator(itemList, options);
    }
}

export class ModelOption {
    modelFieldTypeMappingList: Model_Field_Type_Mapping_V2[];
    modelList: Model_V2[];
    modelConfigList: Model_Config_V2[];
    modelFieldList: Model_Field_V2[];
    modelIndexList: ModelIndex_V2[];
    requiredRuleList: Required_Rule_V2[];
    project: Project;
    basicConfigs: BasicConfig[];
    sysModelFieldList: Model_Field_V2[];
}
