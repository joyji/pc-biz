import {ref} from 'vue'
import {defineStore} from 'pinia'
import {rest} from "@amix/components"


// 你可以对 `defineStore()` 的返回值进行任意命名，但最好使用 store 的名字，同时以 `use` 开头且以 `Store` 结尾。(比如 `useUserStore`，`useCartStore`，`useProductStore`)
// 第一个参数是你的应用中 Store 的唯一 ID。
export const useAppStore = defineStore('app', () => {
	const globalProperties = ref({})
	const menuData = ref([])
	const treeData = ref([])
	const loading = ref(true)
	const menuWidth = ref('')
	const treeState = ref('none')
	const menuType = ref('')
	const theme = ref(null)
	const themeColor = ref(null)
	const themeColorB = ref(null)
	const themeBgColor = ref(null)
	const themeBgColorB = ref(null)
	const pageType = ref('')
	const error = ref(false)
	const status = ref(false)
	const navTreeCollapse = ref(true)
	const permissions = ref([])
	const menuList = ref([])
	const tabs = ref([])
	const activeTabId = ref('')
	const topFixed = ref({})
	// 存储组件id，用于当tab页刷新的时候或者关闭得时候判断是否需要再次确认
	const comData = ref({})
	const tabLeaveList = ref({})
	const tabWeight = ref(1)
	const closedTabStack = ref([])
	const compareData = ref({})

	function menuMount(data) {
		menuData.value = data
		loading.value = false
	}

	function resetPageMode(value, flag) {
		if (flag === 'page') {
			pageType.value = value
		}
		if (flag === 'color') {
			themeColor.value = value
			rest.post('/auth/user/my/saveBehavior',
				{ id: cache.getItem('colorId'), objectId: value + '&' + themeColorB.value, objectType: 'MySkinColor' },{},'config')
		}
	}

	function changeTopFixed(tabId, flag) {
		const tFixed = { ...topFixed.value };
		tFixed[tabId] = flag;
		topFixed.value = tFixed
	}

	function comDataChange(comId, status) {
		if (!status) {
			delete comData.value[`${activeTabId.value}-${comId}`]
		} else {
			comData.value[`${activeTabId.value}-${comId}`] = status
		}
	}

	// 当tab页刷新的时候或者关闭得时候调用
	function getTabLeave(id) {
		return tabLeaveList.value[id]
	}

	function setTabLeave(id, func) {
		tabLeaveList.value[id] = func
	}
	function setCompareData(id,type,data){
		if(compareData[id]){
			compareData[id][type]=data;
		}else{
			compareData[id]={[type]:data}
		}
		
	}
	function getCompareData (id){
		return compareData[id]
	}
	function deleteCompareData (id){
		delete compareData[id]
		console.log(compareData);
	}

	return {
		globalProperties,
		menuData,
		treeData,
		loading,
		menuWidth,
		treeState,
		menuType,
		themeColor,
		themeColorB,
		themeBgColor,
		themeBgColorB,
		pageType,
		error,
		status,
		navTreeCollapse,
		permissions,
		menuList,
		tabs,
		activeTabId,
		topFixed,
		comData,
		// action
		menuMount,
		resetPageMode,
		changeTopFixed,
		comDataChange,
		getTabLeave,
		setTabLeave,
		tabWeight,
		closedTabStack,
		getCompareData,
		setCompareData,
		deleteCompareData
	}

})
