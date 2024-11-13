/**
 * 选项类型（v2）
 */
export class Option_Type_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 选项子类型
     */
    subType: string;

    /**
     * 选项类型编码
     */
    code: string;

    /**
     * 选项类型名称
     */
    name: string;

    /**
     * 数据类型
     */
    dataType: string;

}

/**
 * 选项数据（v2）
 */
export class Option_Data_V2 {

    /**
     * 主键
     */
    id: string;

    /**
     * 选项项名称
     */
    name: string;

    /**
     * 选项项编码
     */
    code: string;

    /**
     * 选项类型主键
     */
    optionTypeId: string;

    /**
     * 描述
     */
    description: string;
}

/**
 * 选项类型元数据
 */
export class Option_Type_8_0 {

    /**
     * 主键
     */
    id: string;

    /**
     * 选项子类型
     */
    subType: string;

    /**
     * 选项类型编码
     */
    code: string;

    /**
     * 选项类型名称
     */
    name: string;

    /**
     * 数据类型
     */
    dataType: string;

    /**
     * 选项数据列表
     */
    optionDataList: Option_Data_8_0[];

}

/**
 * 选项数据元数据
 */
export class Option_Data_8_0 {

    /**
     * 主键
     */
    id: string;

    /**
     * 选项项名称
     */
    name: string;

    /**
     * 选项项编码
     */
    code: string;

    /**
     * 选项类型主键
     */
    optionTypeId: string;

    /**
     * 描述
     */
    description: string;
}
