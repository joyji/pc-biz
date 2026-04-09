/**
 * 使用信息API - 提供一系列用于处理表单状态和数据的方法
 * @param props - 组件的props
 * @param state - 组件的状态
 * @param _this - 组件的实例
 * @param formRef - 表单的引用
 * @param onValuesChange - 当表单值改变时的回调函数
 * @param calcInfoHeader - 计算信息头部的函数
 * @param buttonPermissionType - 按钮权限类型
 * @param _getData - 获取数据的函数
 * @returns 返回一个对象，包含各种用于操作表单状态和数据的方法
 */

import nzhcn from "nzh/cn";
import * as dataForm from "../../utils/dataform";
import {getComponentLangData} from "../../utils/lang";
import {Message, Modal, Button} from "../components";
import {getDataformPermissions} from "../../utils/permissions";
import {cache, eventBus} from "@amix/tools";
import scrollIntoView from "dom-scroll-into-view";
import { nextTick } from "vue";


function useInfoApi(props, state, _this, formRef, {onValuesChange, calcInfoHeader, buttonPermissionType, _getData}) {
	// 设置表单项的值
	const setValue = (itemId, value) => {
		setData({ [itemId]: value })
	};
	// 设置表单项的默认值
	const setDefaultValue = (itemId, value) => {
		state.defaultValue[itemId] = value;
		setData({ [itemId]: value })
	};
	// 获取表单项的值
	const getValue = (itemId) => {
		return state.formState[itemId];
	};
	// 设置表单数据
	const setData = (data) => {
		const eleNames =
			state.dataForm && state.dataForm.elements.map((item) => item.code);
		const propNames = Object.keys(data);
		// 删除不存在的值
		propNames.forEach((item) => {
			if (!eleNames.includes(item)) {
				delete data[item];
			}
		});
		state.formState = Object.assign(state.formState, data);
		onValuesChange(data, state.formState);
	};
	// 设置表单默认数据
	const setDefaultData = (data) => {
		state.defaultValue = {
			...state.defaultValue,
			...data,
		};
		setData(data);
	};
	// 获取表单数据
	const getData = (data) => {
		let dataObject = {}
		if (data) {
			data.map(item => {
				dataObject[item] = state.formState[item];
			})
		} else {
			dataObject = { ...state.formState };
		}
		return dataObject;
	};
	// 获取字典项名称
	const getDictItemName = (dictCode, itemCode) => {
		const item = getDictItem(dictCode, itemCode);
		return item && item.name;
	};
	// 获取字典项
	const getDictItem = (dictCode, itemCode) => {
		const item = state.dict[dictCode] || [];
		const tempItemCode = itemCode || getValue(dictCode);
		return item.filter((d) => d.code === tempItemCode)[0];
	};
	// 获取字典项列表
	const getDictItems = (dictCode) => {
		return state.dict[dictCode] || [];
	};
	// 设置表单项的字典
	const setItemDict = (itemId, cb) => {
		typeof cb==='function'?state.dict[itemId]=cb():state.dict[itemId]=cb;	
		_updateElementUIHint(itemId, cb, "dict", (ele) => ele.code === itemId);
	};
	// 将表单项的值转换为货币格式
	const setItemValueToMoney = (itemId, value) => {
		// 不显示前缀
		state.formState[itemId] = nzhcn.toMoney(value, { outSymbol: false });
	};
	// 设置表单项的可见性
	const setItemVisible = (itemId, status) => {
		_updateElementUIHint(itemId, status, "visible", (ele) => ele.code === itemId);
	};
	// 设置表单项的可见性
	const setItemEncryption = (itemId, status) => {
		_updateElementUIHint(itemId, status, "encryption", (ele) => ele.code === itemId);
	};
	const setItemColSpan = (itemId,status) =>{
		_updateElementUIHint(itemId, status, "colspan", (ele) => ele.code === itemId);

	}
	// 设置表单项的必填状态
	const setItemRequired = (itemId, status) => {
		state.dataFormRequiredStatus = {
			...state.dataFormRequiredStatus,
			[itemId]: status ? "required" : "unrequired",
		};
		_updateElementUIHint(
			itemId,
			status,
			"required",
			(ele) => ele.code === itemId
		);
	};
	// 设置表单项的只读状态
	const setValueReadonly = (itemId, status) => {
		_updateElementUIHint(
			itemId,
			status,
			"readonly",
			(ele) => ele.code === itemId
		);
	};
	// 设置表单项的阅读模式
	const setReadingMode = (itemId, status) => {
		_updateElementUIHint(itemId, status, "reading", (ele) => ele.code === itemId);
	};
	// 设置所有表单项的阅读模式
	const setAllReadingMode = (status) => {
		_updateElementUIHint(true, status, "reading", () => true);
	};
	// 设置表单组的可见性
	const setGroupVisible = (groupId, status) => {
		_updateElementUIHint(
			groupId,
			status,
			"visible",
			(ele) =>
				ele.group === groupId ||
				(ele.group && ele.group.split(":")[0] === groupId)
		);
	};
	// 设置表单组的只读状态
	const setGroupReadonly = (groupId, status) => {
		_updateElementUIHint(
			groupId,
			status,
			"readonly",
			(ele) =>
				ele.group === groupId ||
				(ele.group && ele.group.split(":")[0] === groupId)
		);
	};
	// 设置表单组的阅读模式
	const setGroupReadingMode = (groupId, status) => {
		_updateElementUIHint(
			groupId,
			status,
			"reading",
			(ele) =>
				ele.group === groupId ||
				(ele.group && ele.group.split(":")[0] === groupId)
		);
	};
	// 设置表单项的模板
	const setItemTemplate = (itemId, template, status) => {
		_updateElementUIHint(
			itemId,
			template,
			"editStyle",
			(ele) => ele.code === itemId,
			status
		);
	};
	// 设置表单项的前缀
	const setItemPrefix = (itemId, prefix) => {
		_updateElementUIHint(itemId, prefix, "prefix", (ele) => ele.code === itemId);
	};
	// 设置表单项的后缀
	const setItemSuffix = (itemId, suffix) => {
		_updateElementUIHint(itemId, suffix, "suffix", (ele) => ele.code === itemId);
	};
	const removeItemSuffix=(itemId)=>{
		_deleteElementUIHint(itemId, undefined, "suffix", (ele) => ele.code === itemId);
	}
	// 设置表单项是否允许空格
	const setItemAllowSpace = (itemId, allowSpace) => {
		_updateElementUIHint(
			itemId,
			allowSpace,
			"allowSpace",
			(ele) => ele.code === itemId
		);
	};
	// 设置表单项的提示信息
	const setItemTips = (itemId, tips) => {
		_updateElementUIHint(itemId, tips, "tips", (ele) => ele.code === itemId);
	};
	// 设置表单项的备注信息
	const setItemNotes = (itemId, notes) => {
		_updateElementUIHint(itemId, notes, "note", (ele) => ele.code === itemId);
	};
	const setItemBottomTip = (itemId,tips) =>{
		_updateElementUIHint(itemId, tips, "bottomTip", (ele) => ele.code === itemId);
	}
	// 设置表单项的显示文本
	const setItemText = (itemId, text) => {
		_updateElementUIHint(itemId, text, "text", (ele) => ele.code === itemId);
	};
	// 调用数据表单方法
	const invoke = (methodName, param) => {
		return dataForm.invokeMethod(props.dataFormInvoke, props.dataFormId, methodName, param,props.contextPath);
	};
	// 设置表单项的改变回调，并处理依赖项校验
	const setItemOnChange = (itemId, cb, requiredItems) => {
		state.itemChange[itemId] = cb;
		if (
			(requiredItems && typeof requiredItems === "string") ||
			(Array.isArray(requiredItems) && requiredItems.length > 0)
		) {
			state.requiredItems = {
				...requiredItems,
				[itemId]: [].concat(requiredItems),
			};
		}
	};
	// 设置表单组的模板
	const setGroupTemplate = (groupId, template) => {
		state.groupTemplates = {
			...state.groupTemplates,
			[groupId]: template,
		};
	};
	// 设置标签宽度
	const setLabelWidth = (width) => {
		_updateElementUIHint(null, width, "labelWidth", () => true);
	};
	// 设置表单项标签宽度
	const setItemLabelItemWidth = (itemId, width) => {
		_updateElementUIHint(itemId, width, "label", (ele) => ele.code === itemId);
	};
	//设置表单项标签样式
	const setItemLabelStyle =(itemId,style)=>{
		_updateElementUIHint(itemId, style, "labelStyle", (ele) => ele.code === itemId);
	}
	const setItemClass =(itemId,className)=>{
		_updateElementUIHint(itemId, className, "className", (ele) => ele.code === itemId);

	}
	// 设置表单项标签的前缀
	const setItemLabelPrefix = (itemId, content) => {
		_updateElementUIHint(itemId, content, "labelPrefix", (ele) => ele.code === itemId);	
	};
	// 设置表单项标签的后缀
	const setItemLabelSuffix = (itemId, content) => {
		_updateElementUIHint(itemId, content, "labelSuffix", (ele) => ele.code === itemId);	
	};
	// 设置表单项标签名称
	const setItemLabelItemName = (itemId, name) => {
		_updateElementFirstFloor(itemId, name, "name", (ele) => ele.code === itemId);
	};
	// 设置表单项显示精度
	const setItemMultiplier = (itemId, name) => {
		_updateElementFirstFloor(itemId, name, 'multiplier', ele => ele.code === itemId);
	};
	// 设置表单项允许清空
	const setItemAllowClear = (itemId, status) => {
		_updateElementUIHint(itemId, status, 'allowClear', ele => ele.code === itemId);
	}
	// 获取表单项配置
	const getElements = () => {
		return state.dataForm && state.dataForm.elements;
	}
	// 隐藏表单项标签
	const hiddenItemLabel = (itemId, status) => {
		_updateElementUIHint(itemId, status, 'hiddenLabel', ele => ele.code === itemId);
	}
	// 校验表单
	const validate = async(cb, data, isScroll = true) => {
			try {
				const formValues = await formRef.value.validate()
				if (formValues) {
					try {
						let values = state.formState
						Object.keys(values).map((item) => {
							if (typeof values[item] === "string") values[item] = values[item].trim();
						});
						const res = await dataForm.validateDataOne(props.dataFormDataOneValidate, props.dataFormId, {
							...props.params,
							...values,
							...data,
						},props.contextPath)
						if (res.passed) {
							cb && cb(false);
							return
						}
						// 合并校验结果
						let validateResult = {records: []}
						let tempResult = {...res};
						Object.entries(state.dataFormRequiredStatus).forEach(([key, value]) => {
							if (value === 'unrequired') {
								tempResult.records.hasOwnProperty(key) && Reflect.deleteProperty(tempResult.records, key);
								if (!Reflect.ownKeys(tempResult.records).length && tempResult.fail === 1 && !tempResult.passed) {
									tempResult = {
										...tempResult,
										fail: 0,
										passed: true
									}
								}
							}
						});
						const allValuesRecords = Object.keys(validateResult.records);
						if (
							allValuesRecords.some((r) => validateResult.records[r].length !== 0)
						) {
							tempResult.passed = false;
							allValuesRecords.forEach((record) => {
								if (!tempResult.records[record]) {
									// 如果后端校验没有，则需要增加上去
									tempResult.records[record] = validateResult.records[record];
								} else {
									// 如果后端校验已经存在，则以后端为主
									const tempRecord = [...tempResult.records[record]];
									// 检查后端的必输项是否已经校验
									const requireChecked = tempRecord.some(
										(err) => err.validateType === "Required"
									);
									validateResult.records[record]
										.filter(
											(err) => !(requireChecked && err.validateType === "Required")
										)
										.forEach((err) => {
											if (
												!tempRecord.map((re) => re.message).includes(err.message)
											) {
												tempRecord.push(err);
											}
										});
									tempResult.records[record] = tempRecord;
								}
							});
						}
						state.validateResult = tempResult;
						console.log(validateResult);
						cb &&
						cb(
							tempResult.passed === false &&
							getComponentLangData().dontCheckBy
						);
						if (tempResult.passed === false) {
							isScroll && scrollToError();
						}
					} catch (e) {
						cb && cb(e);
						Modal.error({
							okText: getComponentLangData().confirmInter,
							title: getComponentLangData().saveFailedDataError,
							content: e.message,
						});
						isScroll && scrollToError();
					}
				}
			} catch(e) {
				cb && cb(e);
				isScroll && scrollToError();
			}
	};
	// 滚动到校验失败的内容
	const scrollToError = () => {
		// 滚动到校验失败的内容
		// ant-form-item-control has-error
		// 在弹窗内无法获取到_this.$param，添加判断
		const id = _this.$param?.__id;
		const tab = document.getElementById(id);
		const errorField = tab && tab.querySelector(".ant-form-item-has-error");
		const content = tab && (tab.querySelector(".ro-workflow-proc-collapse")?.querySelector('.ant-tabs-tabpane-active')||tab.querySelector('.ant-tabs-tabpane-active').querySelector('.ro-tabs-content'));
		const modal = document.querySelector(".ro-modal-com");
		const modalCom = modal && modal.children[0];
		const modalErrorField =
			modal && modal.querySelector(".ant-form-item-has-error");
		if (errorField && content) {
			const scrollTop =
				errorField.getBoundingClientRect().top +
				content.scrollTop -
				content.getBoundingClientRect().top;
			content.scrollTo({
				top: 0,
				behavior: 'smooth'
			});
		} else if (tab && errorField) {
			const activeTabId = cache.getCache("activeTabId");
			var element = document.getElementById(activeTabId)?.querySelector('.ro-topFixed');  
			if (element) {  
				scrollIntoView(errorField, tab,{offsetTop:60});
			}else {  
			scrollIntoView(errorField, tab);
			}
		} else if (modalCom && modalErrorField) {
			scrollIntoView(modalErrorField, modalCom);
		}
	};
	// 校验表单项
	const validateItem = async (itemId, isScroll=false) => {
		try {
			await formRef.value.validate([itemId])
		} catch(err) {
			if (err.outOfDate && !err.errorFields.length) {
				isScroll = false;
			}
			isScroll && formRef.value.formInstance.scrollToField([itemId]);
		}	
	};
	// 刷新表单
	const refresh = (params, cb, needChange = true) => {
		// formRef.value.formInstance.resetFields();
	
		return _updateFormData({ ...props, ...(params || {}) }, cb, needChange);
	};
	// 添加按钮
	const addButton = (button) => {
		const buttons = [].concat(button).map((but, i) => {
			const btnProps = {
				...but,
				title: but.title,
				key: but.name || `${props.dataFormId}-Button${i}`,
				style: { ...but.style },
				type: but.type,
				onClick: but.onClick,
				icon: but.icon,
				dataformOpeType: but.dataformOpeType,
				url: but.url,
				dataformId: props.dataFormId,
				danger: but.danger,
				disabled: but.disabled,
				group: but.group
			}
			return (
				but.name ?
					<Button {...btnProps}>{but.name}</Button> :
					<Button {...btnProps}/>
			);
		})
		state.buttons = state.buttons.concat(buttons)
		calcInfoHeader();
	};
	const saveWithoutValidate = (cb, data = {}) => {
		// 关闭校验，直接保存
		return saveData(cb, data, true)
	};
	// 保存表单
	const saveData = (cb, data = {}, isNoValidate, duration, isScroll = true) => {
		state.spinning = true;
		// 此处修改是否需要修改请求头
		const result = getDataformPermissions(
			cache.getCache("permissions"),
			props.dataFormId,
			buttonPermissionType
		);
		let type = "post";
		if (result === 4) {
			Modal.error({
				title: "保存失败",
				content: "无权访问",
			});
			cb && cb(new Error("无权访问"));
			state.spinning = false
			return;
		} else if (result === 3) {
			type = "put";
		}
		return new Promise((resolve, reject) => {
			if (isNoValidate) {
				dataFormSaveData(cb, data, resolve, reject, type, duration)
			} else {
				//cb && cb();
				validate(
					(errors) => {
						if (!errors) {
							dataFormSaveData(cb, data, resolve, reject, type, duration)
						} else {
							setTimeout(() => {
								if(errors.errorFields&&errors.errorFields.length>0){
									let message = '必输项未填写，请检查！';
									errors.errorFields.forEach(item=>{
										let customizeError = item.errors?.find(i=>i!=='此项必输')
										 if(customizeError){
											message = customizeError;
										 }
									})
									errors.message = message;
								}
								reject(errors);
								cb && cb(errors);
								state.spinning = false
							});
						}
					},
					data,
					isScroll
				);
			}
		});
	};
	// 添加校验方法
	const addValidate = (name, fuc) => {
		state.validates[name] = fuc;
	};

	// 重置表单
	const resetFields = (fields = []) => {
		// 重置某个或多个组件恢复到界面初始状态
		formRef.value.formInstance.resetFields(fields);
		state.resetFields = fields;
		state.validateResult = {
			...state.validateResult,
			records: Object.keys(state.validateResult.records)
				.filter((f) => !fields.includes(f))
				.reduce((a, b) => {
					const tempA = { ...a };
					tempA[b] = state.validateResult.records[b];
					return tempA;
				}, {}),
		};
	};

	const dataFormSaveData = (cb, data = {}, resolve, reject, type) => {
		const { dataFormId, params, saveMessageEnable, name = "" } = props;
		const values = state.formState;
		Object.keys(values).map((item) => {
			if (typeof values[item] === "string") values[item] = values[item].trim();
		});
		dataForm
			.saveDataOne(props.dataFormDataOneSave, dataFormId, { ...params, ...values, ...data }, type,props.contextPath)
			.then((res) => {
				cb && cb(null, res);
				eventBus.emit('comDataChange', {comId: state.infoId, status: false})
				
				saveMessageEnable &&
				Message.success(name + getComponentLangData().saveSuccess);
				resolve(res);
			})
			.catch((e) => {
				cb && cb(e);
				saveMessageEnable &&
				Modal.error({
					okText: getComponentLangData().confirmInter,
					title: name + getComponentLangData().saveFailed,
					content: e.message,
				});
				reject(e);
			}).finally(_ => {
			state.spinning = false
		});
	};

	const _updateFormData = (props, cb, needChange) => {
		return new Promise((resolve,reject)=>{

		state.spinning = true;
		_getData(props)
			.then((result) => {
				let body = result[0] && result[0].body || {}
					state.dataForm.elements.map(element => {
						body[element.code] = body?.[element.code] === 0 ?
							body?.[element.code] : body?.[element.code] || element.defaultValue
					})
				state.initialValue = body
				state.spinning = false
				if(needChange){
					state.formState = body
					onValuesChange(state.initialValue, state.formState)
				}
				resolve(body)

			})
			.catch((e) => {
				state.spinning = false;
				reject(e)
				Modal.error({
					okText: getComponentLangData().confirmInter,
					title: getComponentLangData().getDetailDataFailed,
					content: e.message,
				});
			})
			.finally(() => {
				cb && cb();
			});
		})
	};

	const _updateElementFirstFloor = (itemId, status, name, match, flag) => {
		state.dataForm = {
			...state.dataForm,
			elements: state.dataForm.elements.map((ele) => {
				if (match(ele)) {
					return {
						...ele,
						[name]: status,
						[`__${name}Flag`]: flag,
					};
				}
				return ele;
			}),
		};
	};
	const _updateElementUIHint = (itemId, suffix, name, match, flag) => {
		 state.dataForm.elements.map((ele) => {
				if (match(ele)) {
					ele.elementUIHint[name] = suffix;
					ele[`__${name}Flag`] = flag;
				}
			});
	};
	const _deleteElementUIHint = (itemId, suffix, name, match, flag) => {
		state.dataForm = {
			...state.dataForm,
			elements: state.dataForm.elements.map((ele) => {
				if (match(ele)) {
					let newEle ={
						...ele,
						elementUIHint: {
							...ele.elementUIHint,
							[name]: suffix,
							[`__${name}Flag`]: flag,
						},
					};
					delete newEle.elementUIHint[name];
					return newEle;
				}
				return ele;
			}),
		};
	};
	return {
		setValue,
		setDefaultValue, // 不会触发onValuesChange方法
		getValue,
		setData,
		setDefaultData, // 不会触发onValuesChange方法
		getData,
		setItemVisible,
		setItemEncryption,
		setItemRequired,
		setValueReadonly,
		setReadingMode,
		setGroupVisible,
		setGroupReadonly,
		setGroupReadingMode,
		setAllReadingMode,
		setItemTemplate,
		setItemPrefix,
		setItemSuffix,
		removeItemSuffix,
		setItemAllowSpace,
		setItemTips,
		setItemNotes,
		setItemText,
		validate,
		validateItem,
		saveData,
		refresh,
		addButton,
		setItemOnChange,
		setGroupTemplate,
		setLabelWidth,
		setItemLabelItemWidth,
		invoke,
		getDictItem,
		getDictItems,
		getDictItemName,
		setItemDict,
		setItemValueToMoney,
		saveWithoutValidate,
		addValidate,
		resetFields,
		setItemLabelItemName,
		setItemMultiplier,
		setItemAllowClear,
		getElements,
		hiddenItemLabel,
		setItemBottomTip,
		setItemLabelSuffix,
		setItemLabelPrefix,
		setItemLabelStyle,
		setItemColSpan,
		setItemClass,
	}
}

export default useInfoApi
