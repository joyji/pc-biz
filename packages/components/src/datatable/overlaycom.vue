<template>
	<component :is="_getComponent"></component>
</template>
<script setup lang="jsx">
import Sortable from 'sortablejs';
import { Icon } from '../index';
import { Button, Select, Menu } from 'ant-design-vue';
import { onMounted, reactive } from 'vue';
const { _prefix } = inject('GLOBAL_CONFIG', {})

const props = defineProps({
	sortfields: {
		type: Array,
		default: () => []
	},
	sortFields: Function,
	closeDropDown: Function
})
const state = reactive({
	multiFields: [],
	sortfields: props.sortfields,
	isStop: false
})
onMounted(() => {
	Sortable.create(document.getElementById('overlay-flag'), {
		animation: 100,
		onEnd: () => {

		},
	});
})
const handlePlusClick = () => {
	const randomK = Math.random();
	if (!state.isStop && (state.multiFields.length < props.sortfields.length)) {
		if (state.multiFields.length + 1 === props.sortfields.length) {
			state.isStop = true
		}
		let multiFields = state.multiFields;
		state.multiFields = multiFields.concat({ key: randomK, sort: 'fa-long-arrow-up' })
	}
};
const handleDelClick = (del) => {
	if (state.isStop) {
		state.isStop = false
	}
	let multiFields = state.multiFields;
	let sortfields = state.sortfields;
	state.multiFields = multiFields.filter((fit) => fit.key !== del.key)
	state.sortfields = del.value ? sortfields.concat(props.sortfields.filter((fit) => fit.name === del.value)) : sortfields
};
const handleSelectChange = (v, k, option) => {
	const _multiFields = [];
	let isSwitch = '', _sortfields = state.sortfields.filter((fit) => fit.code !== option.key);
	state.multiFields.forEach((each) => {
		if (each.key === k) {
			_multiFields.push({ ...each, value: v, code: option.key });
			isSwitch = each.value && each.code;
		} else {
			_multiFields.push(each);
		}
	});
	if (isSwitch) {
		_sortfields = _sortfields.concat(props.sortfields.filter((fit) => fit.code === isSwitch));
	}
	state.multiFields = _multiFields
	state.sortfields = _sortfields
};
const handleResetClick = () => {
	let multiFields = state.multiFields;
	state.sortfields = props.sortfields
	state.multiFields = multiFields.map((item) => ({ ...item, value: '', code: '', sort: 'fa-long-arrow-down' }))
};
const handleSortClick = (values) => {
	let multiFields = state.multiFields;
	state.multiFields = multiFields.map((item) => (item.key !== values.key ? item : ({ ...item, sort: item.sort !== 'fa-long-arrow-up' ? 'fa-long-arrow-up' : 'fa-long-arrow-down' })))
};
const handleConfirmClick = (e) => {
	e.preventDefault();
	const selected = state.multiFields.filter((item) => item.value).map((it) => ({ name: it.code, sortType: it.sort !== 'fa-long-arrow-up' ? 'DESC' : 'ASC' }));
	selected.length && props.sortFields && props.sortFields(selected);
	props.closeDropDown && props.closeDropDown();
};
const _getComponent = () => {
	return (
		<div class={`${_prefix}-overlay-cta`}>
			<Menu id="overlay-flag">
				{
					state.multiFields.length > 0 ?
						state.multiFields.map((item) =>
							<Menu.Item key={item.key} class={`${_prefix}-overlay-menuitem`}>
								<Select class={`${_prefix}-overlay-item`} onChange={(v, option) => handleSelectChange(v, item.key, option)} value={item.value}>
									{state.sortfields.map((selectItem) => <Select.Option key={selectItem.code} value={selectItem.name}>{selectItem.name}</Select.Option>)}
								</Select>
								<Icon type={item.sort} onClick={() => handleSortClick(item)} />
								<Icon type="Icon-Btn-Delete1" onClick={() => handleDelClick(item)} />
							</Menu.Item>,
						)
						: <Menu.Item>请添加条件</Menu.Item>
				}
			</Menu>
			<div class={`${_prefix}-overlay-cta-btns`}>
				<Button disabled={state.isStop} size="small" type="dashed" onClick={handlePlusClick}>
					<Icon type="Icon-Card-Fold" />添加
				</Button>
				<Button type="danger" size="small" onClick={handleResetClick}>重置</Button>
				<Button size="small" type="primary" onClick={handleConfirmClick}>确定</Button>
			</div>
		</div>
	)
}
</script>
