<template>
  <component :is="renderHotKeysInput" />
</template>
<script setup lang='jsx'>
    import { DownOutlined } from '@ant-design/icons-vue';
    import {Message,Menu} from '@amix/components'
    const { proxy } = getCurrentInstance();
    const _this = proxy;
    const props = defineProps({
        keyName:String,
        keyValue:String,
        keyMap:Array,
        resetKeyList:Function,
        key:String,
        prefix:{
            default:'ro',
            type:String
        },
        restKeyList:Array,
        updateKeyMap:Function
    })
    const state = reactive({
        keyValue:props.keyValue,
        currentValue:props.keyValue,
        shiftPress:0
    })
    onMounted(()=>{
        _this.input = document.getElementById(`input${state.keyValue}`);
        _this.input?.addEventListener('keydown', handleKeyDown);
        _this.input?.addEventListener('keyup', handleKeyUp);
    })
    onUnmounted(() => {
        _this.input = document.getElementById(`input${state.keyValue}`);
        _this.input?.addEventListener('keydown', handleKeyDown);
        _this.input?.addEventListener('keyup', handleKeyUp);
    })
    const  updateHotKeys = (key) => {
        const { keyValue } = state;
        const { keyMap } = props;
        let currentKey = "Shift+" + key;
        let isKey = false;
        for (let i = 0; i < keyMap.length; i++) {
            if (keyMap[i].hotkeyValue === currentKey) {
                isKey = true;
                break;
            }
        }
        if (isKey) {
            state.currentValue = keyValue;
            Message.warning("按键重复请重设")
        } else {
            setHotKeys(currentKey)
        }

    }
    const setHotKeys = (key) => {
        const { keyMap, keyName } = props;
        for (let i = 0; i < keyMap.length; i++) {
            if (keyMap[i].hotkeyName === keyName) {
                keyMap[i].hotkeyValue = key
            }
        }
        props.updateKeyMap(keyMap);
        state.keyValue = key;
        state.currentValue = key;
        Message.success("按键可用")
    }
    const handleKeyDown = (e) => {
        const { keyValue, currentValue } = state;
        if (e.shiftKey) {
            state.shiftPress++;
            if(state.shiftPress === 1){
                state.currentValue =currentValue
            }
            if (e.key !== "Shift") {
                let keyCode = e.code;
                if (keyCode.indexOf("Key") === -1) {
                    Message.warning("按键无效请在Shift后接字母")
                    state.currentValue = keyValue;
                } else {
                    updateHotKeys(keyCode.slice(3));
                }
                _this.input?.blur();
                state.shiftPress = 0;
            }
        } else {
            Message.warning("按键无效请按住Shift后按下字母")
            _this.input?.blur();
        }
    }
    const handleKeyUp = (e) => {
        if (e.key === "Shift") {
            state.shiftPress = 0;
        }
    }
    const onBlur = (key) => {
        const { keyValue, currentValue } = state;
        if(currentValue === "Shift+"){
            state.currentValue = keyValue
        }
    }
    const renderMenu = () => {
        const { restKeyList } = props;
        return <Menu>
            {restKeyList?.map((item, index) => {
                if (index < 6)
                    return <Menu.Item key={item} onClick={() => setHotKeys(`Shift+${item}`)}>
                        {`Shift+${item}`}
                    </Menu.Item>
            }) || []}
        </Menu>
    }
    const renderHotKeysInput = () => {
    const { keyValue, currentValue } = state;
        const { prefix } = props;
        return (
            <div className={`${prefix}-comprehensive-setting-hotkeys`}>
                <Dropdown overlay={renderMenu()} >
                    <Input
                        id={`input${keyValue}`}
                        value={currentValue}
                        onBlur={onBlur}
                        className={`${prefix}-comprehensive-setting-hotkeys-input`}
                        suffix={<DownOutlined />}
                    />
                </Dropdown>
            </div>
        )
    }
</script>
