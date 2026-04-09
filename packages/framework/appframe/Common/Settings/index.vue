<template>
  <component :is="renderSettings" />
</template>
<script setup lang="jsx">
import {  Message,  Icon, rest, Button,Tabs } from '@amix/components';
import AuthorizeList from "../Authorize";
import HotKeysManage from "../HotKeysManage";
import selectImg from './IconTreeSelected.png'
import './style/index.less'
const { TabPane } = Tabs;
import { ref } from 'vue';
const { proxy } = getCurrentInstance();
const _this = proxy;
_this.tabList = ["快捷键设置", "授权设置"];
_this.hotkeys = {}
const state = reactive({
    currentLab: _this.tabList[0],
    currentKey: "0"
})
const props = defineProps({
    prefix:{
        default:'ro',
        type:String
    }
})
const changeTab = (key) => {
    state.currentLab = _this.tabList[parseInt(key)],
    state.currentKey = key
}
const  getCurrentBtn = () => {
    if (state.currentKey === "0") {
        return  <div>
        <Button type="thirdly" className={`${props.prefix}-comprehensive-setting-headercontainer-header-btns-com`} onClick={() => resetHotKeys()}>重置</Button>&emsp;
        <Button type="primary" className={`${props.prefix}-comprehensive-setting-headercontainer-header-btns-com`} onClick={() => saveData()}>保存</Button>
        </div>
    }
}
const resetHotKeys = ()=>{
    if (state.currentKey === "0"){
        _this.hotkeys.resetHotKeys();
    }
}
const saveData = () => {
    if (state.currentKey === "0"){
        _this.hotkeys.saveHotKeys();
    }
}
const renderSettings = () => {
    const { currentKey } = state;
    const {prefix} = props;
        return (
            <div className={`${prefix}-comprehensive-setting`}>
                <div className={`${prefix}-comprehensive-setting-headercontainer`}>
                    <div className={`${prefix}-comprehensive-setting-headercontainer-header`}>
                        <span className={`${prefix}-comprehensive-setting-headercontainer-header-text`}>{state.currentLab}</span>
                        <div className={`${prefix}-comprehensive-setting-headercontainer-header-btns`}>{getCurrentBtn()}</div>
                    </div>
                </div>
                <div className={`${prefix}-comprehensive-setting-container`}>

                    <Tabs defaultActiveKey="0" tabPosition={"left"} onChange={(e) => changeTab(e)}>
                        <TabPane tab={<span><img src={selectImg} style={{marginRight:"20px",height:"17px",marginBottom:"3px",visibility:currentKey==="0"?"visible":"hidden"}}/>快捷键设置</span>} key="0">
                            <div className={`${prefix}-comprehensive-setting-container-content`}>
                                <HotKeysManage ref={instance => _this.hotkeys = instance} />
                            </div>
                        </TabPane>
                        <TabPane tab={<span><img src={selectImg} style={{marginRight:"20px",height:"17px",marginBottom:"3px",visibility:currentKey==="1"?"visible":"hidden"}}/>授权设置</span>} key="1">
                            <div className={`${prefix}-comprehensive-setting-container-content`}>
                                <AuthorizeList />
                            </div>
                        </TabPane>
                    </Tabs>
                </div>
            </div>
        );
}
</script>