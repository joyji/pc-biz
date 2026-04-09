<template>
  <component :is="renderHotKeysManage" />
</template>
<script setup lang='jsx'>
    import { DownOutlined } from '@ant-design/icons-vue';
    import HotKeysInput from './HotKeysInput';
    import {Message } from '@amix/components';
    import { useAppStore } from '@/stores/app'
    const store = useAppStore()
    const { proxy } = getCurrentInstance();
    const _this = proxy;
    const datas = [{
            key: 1,
            hotkeyName: "菜单搜索",
            hotkeyValue: "Shift+A"
        }, {
            key: 2,
            hotkeyName: "关闭全部标签",
            hotkeyValue: "Shift+Z"
        }, {
            key: 3,
            hotkeyName: "关闭其他标签",
            hotkeyValue: "Shift+V"
        }, {
            key: 4,
            hotkeyName: "关闭当前标签",
            hotkeyValue: "Shift+X"
        }, {
            key: 5,
            hotkeyName: "回到工作台",
            hotkeyValue: "Shift+H"
        }, {
            key: 6,
            hotkeyName: "上一个标签页",
            hotkeyValue: "Shift+G"
        }, {
            key: 7,
            hotkeyName: "重开标签",
            hotkeyValue: "Shift+C"
        }
    ]
    let settings = JSON.parse(localStorage.getItem("AMIXWHOTKEYSETTING"));
    if (Object.keys(settings).length) {
        for (let i = 0; i < datas.length; i++) {
            datas[i].hotkeyValue = settings[i]
        }
    }
    const state = reactive({
        keyMap:datas
    })
    const props = defineProps({
        prefix:{
            default:'ro',
            type:String
        }
    })
    const resetHotKeys = () => {
        localStorage.setItem("AMIXWHOTKEYSETTING", JSON.stringify({}));
        let list = ["Shift+A", "Shift+Z", "Shift+V", "Shift+X", "Shift+H", "Shift+G", "Shift+C"];
        for (let i = 0; i < datas.length; i++) {
            datas[i].hotkeyValue = list[i]
        }
        state.keyMap = datas;
        if (store.updateKeyMap()) {
            Message.success("快捷键重置成功")
        }
    }

    const saveHotKeys = () => {
        const { keyMap } = state;
        let list = [];
        for (let i = 0; i < keyMap.length; i++) {
            list.push(keyMap[i].hotkeyValue);
        }
        localStorage.setItem("AMIXWHOTKEYSETTING", JSON.stringify(list));
        if (store.updateKeyMap()) {
            Message.success("快捷键设置成功")
        }
    }
    const getRestHotKeys = () => {
        const { keyMap } = state;
        let hotKeyList = [], tempKey = null;
        let restKeyList = [];
        for (let j = 0; j < keyMap.length; j++) {
            hotKeyList.push(keyMap[j].hotkeyValue.slice(6));
        }
        for (var i = 0; i < 26; i++) {
            tempKey = String.fromCharCode(65 + i)
            if (!hotKeyList.includes(tempKey)) {
                restKeyList.push(tempKey)
            }
        }
        return restKeyList;
    }
    const updateKeyMap = (keyMap) => {
        state.keyMap = keyMap
    }
    const getColItems = (item) => {
        return <Col key={item.hotkeyName} span={12}>
            <Row>
            <Col span={8}>
                <div style={{ textAlign: "right", padding: "20px 10px 0 20px" }}><span style={{ marginRight: "10px", fontSize: "14px" }}>{item.hotkeyName}</span></div>
            </Col>
            <Col span={12}>
                <div style={{ paddingTop: "20px" }}>
                    <HotKeysInput
                        keyName={item.hotkeyName}
                        keyValue={item.hotkeyValue}
                        keyMap={state.keyMap}
                        restKeyList={getRestHotKeys()}
                        updateKeyMap={updateKeyMap}
                        key={item.hotkeyValue}
                    />
                </div>
            </Col>
              <Col span={4}></Col>
            </Row>

          
        </Col>
    }
    const renderHotKeysManage = () => {
        const { keyMap } = state;
        const { prefix = "ro" } = props;
        return (
            <Row className={`${prefix}-comprehensive-setting-container-content-row`}>
                {keyMap && keyMap.map(item => getColItems(item))}
            </Row>
        );
    }
    defineExpose({
        resetHotKeys,
        saveHotKeys
    })
</script>
