# 优化点

Vue版本收集了业务开发的痛点，优化了组件的使用方式，使业务开发使用起来更简单，更高效。

## 组件无需引入
* React： 组件使用时需要先引入

```javascript
import {DataTable, Message, Notify, Modal, openModal} from 'roface';
import AuthorizeInfo from "./AuthorizeInfo";

openAuthorizeModal = (settingId, title, readOnly) =>{
	openModal(<AuthorizeInfo/>,{
		title: title,
		width: '30%',
		defaultButton: true,
		settingId: settingId,
		readOnly: readOnly,
		onOk: (modal, compnent, btn) => {
			compnent.AuthorizeInfoSave((err, value) => {
				if (!err) {
					modal.close();
					this.tableRefresh && this.tableRefresh();
				} else {
					btn.setDisabled(false);
				}
			});
		}
	});
};

formReady = (voList) => {
	this.voList = voList;
	Message.info(langData.base.appframe.system.pleaseSelectOneLine);
	Notify.error(langData.base.appframe.BatchJobConsole.synchronizationFailed);
	Modal.info({
		okText: '确定',
		content: '请至少输入一个有效搜索条件',
	});
};

render() {
	return (
			<DataTable
				dataFormId="system-UserOrgList"
				formReady={this.formReady}
				params={{userId: this.userId}}
				selectionType="multiple"
				showPagination={false}
			/>
    )
}
```
* Vue： 组件已经注册到全局，无论是Antd组件还是自定义组件都可以直接使用无需引入

```javascript
import AuthorizeInfo from "./AuthorizeInfo";

const openAuthorizeModal = (settingId, title, readOnly) =>{
	_this.openModal(<AuthorizeInfo/>,{
		title: title,
		width: '30%',
		defaultButton: true,
		settingId: settingId,
		readOnly: readOnly,
		onOk: (modal, compnent, btn) => {
			compnent.AuthorizeInfoSave((err, value) => {
				if (!err) {
					modal.close();
					this.tableRefresh && this.tableRefresh();
				} else {
					btn.setDisabled(false);
				}
			});
		}
	});
};

const formReady = (voList) => {
	this.voList = voList;
	_this.$Message.info(langData.base.appframe.system.pleaseSelectOneLine);
	_this.$Notify.error(langData.base.appframe.BatchJobConsole.synchronizationFailed);
	_this.$Modal.info({
		okText: '确定',
		content: '请至少输入一个有效搜索条件',
	});
};

const render = () => {
	return (
			<DataTable
				dataFormId="system-UserOrgList"
				formReady={formReady}
				params={{userId: ''}}
				selectionType="multiple"
				showPagination={false}
			/>
    )
}
```


## 全局属性调用

在React版本中一些全局属性如：flexTabs、openLoading、closeLoading需要定义props，经过多层传递才可以使用，较为繁琐
在Vue版本将常用全局功能已挂载到全局，通过_this.*即可使用，如：
```javascript
 // 弹出提示
 _this.$Notify.success(langData.base.app.project.saveSuccess);
 _this.$Message.error(langData.base.appframe.common.saveFailed);

 // 弹出确认框
 _this.$Modal.confirm({
	 title: langData.base.appframe.BatchJobConsole.confirmEnable,
	 content: langData.base.appframe.BatchJobConsole.confirmEnableAll,
	 onOk: () => {
		 _this.$rest.post('/batch/jobs/enableAll').then(() => {
			 refresh()
		 })
	 },
	 onCancel: () => {

	 }
 })

 // 发起网络请求
 _this.$rest.post('/collateral/saveCollateral', reminderData).then(() => {
	 _this.$Notify.info(langData.base.app.guaranty.savedSuccessfully);
	 tableRefresh();
 }).catch(e => {
	 _this.$Notify.error(e.message);
 });

 // 打开tab页
 _this.$flexTabs.open(`版本详情`, 'Lease/Configuration/VersionNotice/VersionNoticeInfo', {
	 versionId,
	 status,
	 tabId: props.param.__id
 });
 
 // 关闭tab页
 _this.$flexTabs.close(param.__id);

 // 刷新当前页
 _this.$refresh()

// 打开弹窗
 _this.$openModal(<LawFirmSummary/>, {
	 defaultButton: true,
	 width: '29%',
	 itpoName: props.itpoName,
	 title: langData.base.app.thirdpart.addLawFirm,
	 onOk: (modal, component) => {
		 component.summarySave((err, value) => {
			 if (!err) {
				 modal.close();
			 }
		 });
	 },
	 refresh: tableRefresh
 });
 
 // 获取当前页参数
 _this.$param().__id

 // 获取当前用户信息
 _this.$cache.getUser().id

 // 工具方法调用
 _this.$utils.cloneDeep(state.flowConditionForm)

// 渲染锚点
 _this.$renderAnchor('workflow', props.fieldSets, null, dom, type, props.offsetTop, props.offsetLeft)
```

## 页面参数取值优化

React版本中如果一个页面有可能flexTabs打开页面也有可能弹窗打开，参数取值就分了两种路径

```javascript
constructor(props) {
	super(props);
    this.projectId = props.projectId ? props.projectId : props.params.projectId;
    this.leaseholdBatch = props.leaseholdBatch ? props.leaseholdBatch : props.params.leaseholdBatch;
    this.projectApplyId = props.projectApplyId ? props.projectApplyId : props.params.projectApplyId;
    this.proId=props.proId ? props.proId : props.params.proId;
    this.readOnly=props.readOnly ? props.readOnly : props.params.readOnly;
}

toSubmit = () => {
	this.voinfo.setData({
		projectId: this.projectId,
		leaseholdBatch: this.leaseholdBatch
	});
}
```
优化后，props.params中的同名参数会映射到props中，props.params中的参数会覆盖props中的参数，直接使用props.projectId即可
```javascript
const props = defineProps(["projectId", "leaseholdBatch", "projectApplyId", "proId", "readOnly"])

const toSubmit = () => {
	_this.voinfo.setData({
		projectId: props.projectId,
		leaseholdBatch: props.leaseholdBatch
	});
}
```

## 流程按钮action优化

React版本中配置流程按钮action时，每个页面配置的action都不一样 
```javascript
() => ContractAbolishProcess.commit(processor,param)
```

Vue版本只需要配置commit()即可，对应流程页面实现commit方法即可
```javascript
() => commit(processor,param)
```

