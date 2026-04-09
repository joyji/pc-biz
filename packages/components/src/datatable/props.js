export const props = {
	//是否开启编辑行
	editMode: {
		type: Boolean,
		default: false
	},
	//设置行编辑
	editModeRows: {
		type: Array,
		default: () => []
	},
	//设置列编辑
	editModeColumns: {
		type: Array,
		default: () => []
	},
	//可编辑单元格
	cellEdit: {
		type: Map,
		default: () => new Map()
	},
	//单元格只读
	cellReadyOnly: {
		type: Map,
		default: () => new Map()
	},
	//设置行只读
	readonlyModeRows: {
		type: Array,
		default: () => []
	},
	//是否分页
	showPagination: {
		type: Boolean,
		default: true
	},
	//分页保存
	savePage: {
		type: Boolean,
		default: false
	},
	//分页器条目配置,是否可以改变 pageSize
	showSizeChanger: {
		type: Boolean,
		default: true
	},
	//分页器条目配置,是否可以快速跳转至某页
	showQuickJumper: {
		type: Boolean,
		default: true
	},
	//列表项是否不可选
	closeSelection: {
		type: Boolean,
		default: false
	},
	//列表项选择类型，multiple or single
	selectionType: {
		type: String,
		default: 'single'
	},
	//是否请求数据
	requestData: {
		type: Boolean,
		default: true
	},
	//列表项唯一识别码
	majorKey: {
		type: String,
		default: '__key'
	},
	//列表内容过长强制不换行
	nowrap: {
		type: Boolean,
		default: true
	},
	//是否允许跨页选择
	crossPageSelect: {
		type: Boolean,
		default: true
	},
	//是否允许跨页选择
	searchMultiple: {
		type: Boolean,
		default: false //已废弃
	},
	//每页条数
	pageSize: {
		type: Number,
		default: 10
	},
	//DataTable实例，无数据
	formReady: {
		type: Function,
		default: () => {}
	},
	//DataTable实例，有数据
	dataReady: {
		type: Function,
		default: () => {}
	},
	//表格挂载完成后执行的回调函数
	didMount: {
		type: Function,
		default: () => {}
	},
	//悬浮按钮组及搜索框
	buttonFixed: {
		type: Boolean,
		default: false
	},
	//模板id，用于获取模板及数据
	dataFormId: {
		type: String,
		required: true
	},
	//请求参数，用于获取模板及数据
	params: {
		type: Object
	},
	activateGlobalLoad: {
		type: Function
	},
	closeGlobalLoad: {
		type: Function
	},
	//设置列表可排序,值为需要保存序号的字段
	sortName: {
		type: String
	},
	//获取鼠标点击选中记录的数据
	onSelectRow: {
		type: Function
	},
	//表格过滤器选项
	filterItems: {
		type: Object
	},
	//多选表格过滤器选项
	filterMultiple: {
		type: Object
	},
	//是否隐藏筛选列
	disIndexColumn: {
		type: Boolean
	},
	filterTitleProp: {
		type: Object
	},
	//弃用
	operationObject: {
		type: Object
	},
	filterNorY: {
		type: Array,
		default: () => []
	},
	operationFunction: {
		type: Object
	},
	//重构数据函数
	refactorData: {
		type: Function
	},
	//表格对比参数
	compareParams: {
		type: Object
	},
	//需要合并的列
	mergeColumns: {
		type: Array
	},
	//数据请求完成回调函数
	onBeforeRenderData: {
		type: Function,
		default: () => {}
	},
	//列值变动时回调函数
	onChange: {
		type: Function
	},
	//列表展示类型
	dataTableType: {
		type: String
	},
	//禁止行选中
	noRowchecked: {
		type: Boolean
	},
	//是否是分组表格
	isTreeSelectd: {
		type: Boolean
	},
	//需要分组的属性
	groupIdField: {
		type: String
	},
	//是否展示按钮组
	enableButtonBar: {
		type: Boolean,
		default: true
	},
	//单元格中组件悬浮框弹出时,是否自动调整位置
	disabledContainer: {
		type: Boolean
	},
	//双击行时回调函数
	rowOnDoubleClick: {
		type: Function
	},
	//设置高级搜索展开时搜索内容的列数
	adSearchColumn: {
		type: Number
	},
	//设置高级搜索展开时是否显示清空按钮
	clearBtn: {
		type: Boolean
	},
	//翻页时回调函数
	onPageChanged: {
		type: Function
	},
	//是否保存选中行数据
	isSave: {
		type: Boolean
	},
	//按钮组面板距离顶部的偏移量
	buttonOffsetTop: {
		type: Number,
		default: 0
	},
	//按钮组面板距离左部的偏移量
	buttonOffsetLeft: {
		type: Number,
		default: 0
	},
	handleCustom: {
		type: Object
	},
	multiFieldSort: {
		type: Boolean,
	},
	//是否显示表头面包屑
	breadCrumbVisible: {
		type: Boolean
	},
	//面包屑数据集合
	breadCrumbList: {
		type: Array
	},
	//显示模糊查询
	autoSearchVisible: {
		type: Boolean,
		default: true
	},
	overlayItemNum: {
		type: Number,
		default: 10
	},
	dragChange: {
		type: Function
	},
	//面包屑单击事件
	breadCrumbClick: {
		type: Function
	},
	ifShare: {
		type: Object
	},
	//表格及搜索框的大小(正常或迷你类型)
	size: {
		type: String
	},
	//设置表格样式
	containerStyle: {
		type: Object
	},
	// //拖动改变列表列宽
	// resizeable: {
	// 	type: Boolean
	// },
	//是否隐藏模糊查询
	hideQuickSearch:{
		type:Boolean
	},
	//是否隐藏高级查询
	hideAdBtn: {
		type: Boolean
	},
	//多选/单选,checkbox or radio
	type: {
		type: String
	},
	//分页器条目配置,指定每页可以显示多少条
	pageSizeOptions: {
		type: Array
	},
	//是否是简单列表getCheckboxProps
	simpleTable: {
		type: Boolean,
		default: false
	},
	//分页器条目配置,是否显示数据总数
	showTotal: {
		type: Boolean,
		default:true
	},
	//复选框属性配置
	getCheckboxProps: {
		type: Function
	},
	//设置横向或纵向滚动，也可用于指定滚动区域的宽和高
	scroll: {
		type: Object
	},
	//弃用
	bordered: {
		type: Boolean,
		default: true
	},
	//是否开启虚拟滚动[废弃]
	// isVirtual: {
	// 	type: Boolean,
	// 	default: false
	// },
	//卡片标题
	legend: {
		type:String
	},
	//是否去除卡片
	noCard: {
     type:Boolean
	},
	//卡片是否展开
	expanded: {
		type: Boolean,
		default: true
	},
	//卡片是否存在折叠功能
	showArrow:{
		type:Boolean
	} ,
	cardHeightScreen:{
		type:Boolean
	} ,
	//快速查询
	customSearch: {
		type: Boolean,
		default: true
	},
	//条件查询
	isConditionSearch: {
		type: Boolean,
		default: false
	},
	//模糊查询
	rangeSearchOption: {
		type: [Boolean, Object],
		default: false
	},
	//是否刷新
	shouldRefresh: {
		type: Boolean,
		default: false
	},
	//自定义是否刷新函数
	changeShouldRefresh: {
		type:Function
	},
	//是否显示列边框
	noColumnBorder: {
		type: Boolean,
		default: false
	},
	closeMultiSelectRowClick: {
		type: Boolean,
		default: false, //仅选中复选框选中行记录，单击行禁止选中
	},
	enableSubTotal: {
		type: Boolean,
		default: false
	},
	enableTotal: {
		type: Boolean,
		default: false
	},
	selections: {
		type: Boolean,
		default:false
	},
	dataFormMeta: {
		type: String,
		default: '/dataform/meta'
	},
	dataFormDataList: {
		type: String,
		default: '/dataform/data/list'
	},
	dataFormInvoke: {
		type: String,
		default: '/dataform/invoke'
	},
	dataFormDataListSave: {
		type: String,
		default: '/dataform/save/list'
	},
	dataFormDataItemDelete: {
		type: String,
		default: '/dataform/delete/one'
	},
	dataFormDataListDelete: {
		type: String,
		default: '/dataform/delete/list'
	},
	dataFormDataListValidate: {
		type: String,
		default: '/dataform/validate/list'
	},
	dataExcel: {
		type: String,
		default: '/dataform/excel/data/list'
	},
	asyncDataExcel: {
		type: String,
		default: '/dataform/async/excel/data/list'
	},
	autoDataExcel: {
		type: String,
		default: '/dataform/auto/excel/data/list'
	},
	multiSheetDataExcel: {
		type: String,
		default: '/dataform/multiSheet/excel/data/list'
	},
	demo: {
		type: Boolean,
		default: false
	},
	rightClick: Function,
	expandedRowRender:Function,
	adSearchTerm:{
		type:Object,
		default:{}
	},
	openAdSearch:{
		type:Boolean,
		default:false
	},
	onSelectAll:Function,
	onSelectInvert:Function,
	contextPath:String,
	//隐藏表格主体
	hideBody: {
		type: Boolean,
		default: false
	},
	//高级搜索切换事件
	adBtnOnChange: {
		type: Function
	},
	//loading状态
	getLoading: {
		type: Function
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
	expandedRowKeys:{
		type:Array
	},
	onExpand:{
		type:Function
	},
	defaultExpandAllRows:{
		type:Boolean,
		default:false
	},	
	//默认选中行
	 selectedRowKeys:{
		type:Array
	 },
	 //搜索
	 doSearch:{
		type:Function
	 },
	 //隐藏序号
	 hiddenSerial:{
		type:Boolean,
		default:false,
	 },
	 //自定义表头
	 headerCell:{
		type:Object,
	 },
	 //固定表头
	 autoScroll:{
		type:Boolean,
		default:false
	 },
	 //是否在弹框中
	 isModal:{
		type:Boolean,
		default:false
	 },
	 canSelect:{
		type:Boolean,
		default:false
	 },
	 disableAutoScroll:{
		type:Boolean,
		default:false
	 },
	 hiddenTooltipColumns:{
		type:Array
	 },
	 shouldGetMeta:{
		type:Boolean,
		 default:true,
	 },
	 showToolTip: {
		type: Boolean,
		default: true
	 },
	 showHeaderTips: {
		type:Boolean,
		default:false
	 },
	 expandIcon: Function,
	 minusY:{
		type:Number,
		default:0
	 },
	rowOnClick:Function,
	distinctAutoSearch: {
		type:Boolean,
		default:true
	},
	filterChange:{
		type:Function
	},
	resetFun:{
		type:Function
	},
	//高级搜索自定义事件
	adSearchFun:{
		type:Function
	},
	//是否支持拖动列,进行自定义列的顺序（固定列不支持拖动）
	canDrag:{
		type:Boolean,
		default:false
	},
	//列伸缩：拖动改变列宽
	resizable:{
		type:Boolean,
		default:true
	}
}
