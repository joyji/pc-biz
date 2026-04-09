<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import { Tree, Button } from 'ant-design-vue'
import { rest } from '..'
import { cache, I18N } from "@amix/tools"
const props = defineProps({
  filterTitle: {
    type: Array,
    default: () => []
  },
  confirm: Function,
  clearFilters: Function,
  filterTitleChecked: Function,
  dataformId: String,
  refresh: Function,
  titleFilterValue: Array
})
const state = reactive({
  filterTitle: props.filterTitle,
  titleFilterValue: props.titleFilterValue,
  searchValue: ''
})

const onCheck = (checkedKeys) => {
  state.titleFilterValue = checkedKeys
}
const handleSearch = (confirm, filterTitleChecked, filterTitle) => {
  saveValue(state.titleFilterValue)
  confirm()
  filterTitleChecked && filterTitleChecked(state.titleFilterValue, filterTitle.map(item => item.key))
}
const ConfirmRevert = (filterTitleChecked, filterTitle) => {
		props.confirm();
		const curRevert = JSON.parse(JSON.stringify(filterTitle)).filter(fit => !state.titleFilterValue.includes(fit.key)).map(item => item.key);
		saveValue(curRevert);
		filterTitleChecked && filterTitleChecked(curRevert, filterTitle.map(item => item.key));
    state.titleFilterValue = curRevert
	};
const handleReset = (clearFilters, filterTitleChecked, filterTitle) => {
  clearFilters()
  state.titleFilterValue = []
  saveValue([])
  filterTitleChecked && filterTitleChecked([], filterTitle.map(item => item.key))
  // filterTitleChecked && filterTitleChecked(filterTitleValues,filterTitleValues);
}
const saveValue = (value) => {
  const { dataformId, refresh } = props;
		const saveValue = [];
		state.filterTitle.length && state.filterTitle.forEach((item) => {
			value.length && value.forEach((it) => {
				if (item.key === it) {
					saveValue.push(it);
				}
			});
		});
		rest.post('/common/listSelect/saveCustomList', { objectId: dataformId, userId: JSON.parse(cache.getItem('user')).id, value: JSON.stringify(saveValue) });
		refresh && refresh();
    state.searchValue = ''
}
const DropChange = (info) => {
	console.log(info);
};
const render = () => {
  const loop = (data) => {
			data = data.map((item) => {
				if (item.title) {
					const index = item.title.indexOf(state.searchValue);
					const beforeStr = item.title.substr(0, index);
					const afterStr = item.title.substr(index + state.searchValue.length);
          const title =  index > -1 ? (
            	<span>
            		{beforeStr}
            		<span style={{ color: 'red' }}>{state.searchValue}</span>
            		{afterStr}
            	</span>
            ) : (
            	<span>{item.title}</span>
            );
					if (item.children) {
						return { title, key: item.key, children: loop(item.children) };
					}

					return {
						title,
						key: item.key,
					};
				}
			});
			return data;
		};
  return (
    <div class='TreeFilterTitleSelection' style={{width:'166px',paddingTop:'0px' ,position: 'absolute', background: '#fff', borderRadius: '4px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)', marginTop: '10px' }}>
      <div style={{maxHeight: '500px', overflow: 'scroll', marginTop: '6px' }}>
        <Tree
          checkable
          onDrop={DropChange}
          treeData={loop(state.filterTitle)}
          onCheck={(checkedKeys, e) => onCheck(checkedKeys)}
          selectable={false}
          checkedKeys={state.titleFilterValue}
        />
      </div>
      <div style={{ height: '30px',marginTop:'8px' }}>
        <div style={{ marginLeft: 0, marginBottom: '8px',width: '260px'}}>
						{/* <Input value={searchValue} style={{ width: 260,height:36 }} placeholder="搜索" suffix={<Icon type="Icon-Form-Input-Search-Nomal" />} onChange={e => this.onInput(e)} /> */}
				</div>
        <Button
            type='secondary'
            size='small'
            onClick={
              () => handleReset(props.clearFilters, props.filterTitleChecked, state.filterTitle)
            }
            class='TreeFilterTitleSelection-button'
            style={{ width: '28px', marginRight: '40px',marginLeft:'5px',border:'0px'}}
        >
          {I18N.lang === 'zhCN' ? '重置' : 'Reset'}
        </Button>
        <Button
          type='secondary'
          size='small'
          onClick={() => handleSearch(props.confirm, props.filterTitleChecked, state.filterTitle)}
          style={{  width: '28px', marginRight: '18px',border:'0px'}}
        >
          {I18N.lang === 'zhCN' ? '确定' : 'Confirm'}
        </Button>
        <Button
						type='secondary'
						size='small'
						onClick={() => ConfirmRevert(props.filterTitleChecked, state.filterTitle)}
						style={{ width: '28px', marginRight: '12px',border:'0px'}}
					>
						{I18N.lang === 'zhCN' ? '反选' : 'ConfirmRevert'}
					</Button>
      </div>
    </div>
  )
}
</script>
<style lang='less'>
</style>
