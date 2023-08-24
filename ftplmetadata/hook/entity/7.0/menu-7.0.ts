export class Menu_7_0 {
    id: string; //主键
    code: string; //编码
    name: string; //名称
    icon: string; //图标
    description: string; //描述
    type: string; //菜单类型（内置：按钮，菜单进行选择，外加自定义输入）
    openWay: string; //打开方式(内置：内部链接(路由)，新窗口，当前窗口，iframe进行选择，外加自定义输入)
    target: string; //跳转页面
    url: string; //路由地址
    isShow: string; //是否显示（0：否，1：是）
    isUser: string; //当前菜单组绑定的前端模块是否使用(只能使用一个)
    ctrlType: string; //控制类型（data：数据权限类型菜单，system：系统类型菜单，其他待定）
    permiCode: string; //权限编码
    parentId: string; //父节点ID
    parentIds: string; //所有父级编号,用英文逗号隔开
    workId: string; // 应用ID
    projectId: string; // 模块ID
    treeSort: string;//本级排序号（升序）
}

export class MenuApi_7_0 {
    menuId: string; //菜单ID
    pageId: string; //页面ID
    pageHistoryApiId: string; //apiID
    api: string; //api
    apiType: string; //api类型（post，get等）
    namespace: string; //后端命名空间
    workId: string; // 应用ID
    projectId: string; // 模块ID
    menuCode: string; //菜单编码
    menuName: string; //菜单名称
    serviceCode: string; // 服务编码
}