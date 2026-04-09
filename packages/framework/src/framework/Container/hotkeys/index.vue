<template>
  <slot></slot>
</template>
<script setup lang="jsx">
import hotkeys from 'hotkeys-js';
import { useAppStore } from '@/stores/app'
const store = useAppStore()
const { proxy } = getCurrentInstance();
const _this = proxy;
const state = reactive({
  keyMap:{},
  handlers:null,
  status:true
});
const props = defineProps({
    flexTabsRef:Object
})
let hotKeysThis = {}
hotKeysThis.prevTabStack = [];
hotKeysThis.count = 0; // 标记上一个tab页按键次数
onMounted(() => {
  store.updateKeyMap = updateKeyMap;
  updateKeyMap();
})

const activeSearchMenu = () => {
    console.log(props.flexTabsRef,234);
    store.activeSearch && store.activeSearch();
}

const closeAllTab = () => {
    _this.$flexTabs.closeAllTabs();
}

const closeOtherTab = () => {
    _this.$flexTabs.closeOtherTabs();
}

const closeCurrentTab = () => {
    const hash = window.location.hash;
    const tabs = store.tabs;
    if(tabs.length === 1){
        closeAllTab();
    }else{
        let paramStr = '';
        let param = {};
        try {
            paramStr = decodeURIComponent(atob(hash.split('?')[1]));
            param = (paramStr && JSON.parse(paramStr)) || {};
        } catch (e) {
            console.log(e)
        }
        const id = param.__id;
        _this.$flexTabs.closeTab(id);
    }
}

const backToDashBoard = () => {
    _this.$flexTabs.goToTab();
}

const backToPreviousTab = () => {
    const tabs =  store.tabs;
    const tabWeight =  store.tabWeight;
    console.log(tabWeight,12456);
    hotKeysThis.prevWeight = hotKeysThis.prevWeight || tabWeight;
    // 判断是鼠标点击 还是 快捷键
    if (hotKeysThis.prevWeight !== tabWeight) {
        hotKeysThis.prevWeight = tabWeight;
        hotKeysThis.count = 0;
    }
    hotKeysThis.count++;
    hotKeysThis.prevTabStack = tabs.filter(item => item.tabWeight !== tabWeight).sort((a, b) => a.tabWeight - b.tabWeight);
    const temp = [...hotKeysThis.prevTabStack];
    const num = hotKeysThis.count;
    const prev = temp.splice(-num, 1)[0];
    prev &&  _this.$flexTabs.clickTab(prev, true);
}

const reOpenClosedTab = () => {
    const closeTab =  store.closedTabStack || [];
    const lastCloseTab = closeTab.pop();
    lastCloseTab &&  _this.$flexTabs.goToTab(lastCloseTab);
}
const updateKeyMap=()=>{
    let settings = JSON.parse(localStorage.getItem("AMIXWHOTKEYSETTING") || "{}");
    if(Object.keys(settings).length){
        state.keyMap = {
            SEARCH_MENU: settings[0],
            CLOSE_ALL_TAB: settings[1],
            CLOSE_OTHER_TAB: settings[2],
            CLOSE_CURRENT_TAB: settings[3],
            BACK_TO_DASHBOARD: settings[4],
            BACK_TO_PREVIOUS_TAB: settings[5],
            REOPEN_CLOSED_TAB: settings[6]
        };
    }else{
       state.keyMap = {
            SEARCH_MENU: ["Shift+A"],
            CLOSE_ALL_TAB: ["Shift+Z"],
            CLOSE_OTHER_TAB: ["Shift+V"],
            CLOSE_CURRENT_TAB: ["Shift+X"],
            BACK_TO_DASHBOARD: ["Shift+H"],
            BACK_TO_PREVIOUS_TAB: ["Shift+G"],
            REOPEN_CLOSED_TAB: ["Shift+C"]
        };
    }
    hotKeysThis.handlers = {
        SEARCH_MENU:activeSearchMenu,
        CLOSE_ALL_TAB:closeAllTab,
        CLOSE_OTHER_TAB:closeOtherTab,
        CLOSE_CURRENT_TAB:closeCurrentTab,
        BACK_TO_DASHBOARD:backToDashBoard,
        BACK_TO_PREVIOUS_TAB:backToPreviousTab,
        REOPEN_CLOSED_TAB:reOpenClosedTab
    }
    Object.keys(state.keyMap).forEach(item=>{
        hotkeys(state.keyMap[item],(event, handler)=>{
            event.preventDefault()
            hotKeysThis.handlers[item] && hotKeysThis.handlers[item]()
        })
    })
}
</script>














































































































































