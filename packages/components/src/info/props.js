export const props = {
	// 表单id用于发送请求获取模版及数据
	dataFormId: {
		type: String,
		default: ''
	},
	// 请求参数
	params: {
		type: Object,
		default: null
	},
	// 只读模式
	reading: {
		type: Boolean,
		default: false
	},
	// 模版渲染完成事件
	formReady: {
		type: Function,
		default: null
	},
	// 数据渲染完成事件
	dataReady: {
		type: Function,
		default: null
	},
	// 表单标签宽度
	labelWidth: {
		type: [Boolean, String],
		default: false
	},
	// 是否显示保存成功及失败提示
	saveMessageEnable: {
		type: Boolean,
		default: true
	},
	// 菜单渲染到body还是父节点
	disabledContainer: {
		type: Boolean,
		default: true
	},
	// 按钮绝对定位
	buttonFixed: {
		type: Boolean,
		default: false
	},
	// 按钮绝对定位时离顶部距离
	buttonOffsetTop: {
		type: Number,
		default: 0
	},
	// 按钮绝对定位时离左侧距离
	buttonOffsetLeft: {
		type: Number,
		default: 0
	},
	defaultKeys: {
		type: Array,
		default: () => []
	},
	nodeColor: {
		type: String,
		default: null
	},
	tableBorder: {
		type: Boolean,
		default: false
	},
	// 空值显示
	valueNullHolder: {
		type: String,
		default: ''
	},
	// 标签对齐方式
	labelAlign: {
		type: String,
		default: ''
	},
	// 锚点是否展示在右侧
	navigationRight: {
		type: Boolean,
		default: false
	},
	// 锚点是否展示在左侧
	navigationLeft: {
		type: Boolean,
		default: false
	},
	// 锚点距顶部位置
	offsetTop: {
		type: Number,
		default: 0
	},
	// 锚点距左侧位置
	offsetLeft: {
		type: Number,
		default: 0
	},
	formItemW: {
		type: String,
		default: ''
	},
	//  使用amixBuile自定义配置formItem宽度时需设置amixBuildWidth 为true 否则默认等宽
	amixBuildwidth: {
		type: String,
		default: ''
	},
	// 挂载完成事件
	didMount: {
		type: Function,
		default: null
	},
	// 表单值修改监听事件
	onValuesChange: {
		type: Function,
		default: null
	},
	// 	定义DatePicker、cascader等组件的浮层的容器
	containerId: {
		type: String,
		default: ''
	},
	compareColumn: {
		type: Number,
		default: 0
	},
	// 自定义布局， {customSpan: 0, exclude: []}
	customLayout: {
		type: Object,
		default: null
	},
	// 表单模版接口
	dataFormMeta: {
		type: String,
		default: '/dataform/meta'
	},
	// 表单数据接口
	dataFormDataOne: {
		type: String,
		default: '/dataform/data/one'
	},
	// 自定义校验接口
	dataFormInvoke: {
		type: String,
		default: '/dataform/invoke'
	},
	// 自定义保存接口
	dataFormDataOneSave: {
		type: String,
		default: '/dataform/save/one'
	},
	// 自定义校验接口
	dataFormDataOneValidate: {
		type: String,
		default: '/dataform/validate/one'
	},
	// 模版及数据
	data: {
		type: Object,
		default: null
	},
	contextPath:String,
	//表单项提示信息
	valueTips:{
		type: Object,
		default: {}
	},
	//对比模板区分
	compareL:{
		type:Boolean,
	},
	//对比模板区分
	compareR:{
		type:Boolean,
	},	
	//对比Id
	compareId:{
		type:String,
	},
	//是否显示差异
	showDiff:{
		type:Boolean,
	},
	columnNumber:{
		type:Number,
	}
	
}
