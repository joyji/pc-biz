<template>
 <component :is='render'></component>
</template>
<script lang='jsx' setup>
import {iconData} from '../iconInfo.js';
import {Message} from '../../index'
import copy from 'copy-to-clipboard';
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({
    iconList:iconData['glyphs']
});
const copyIcon = (type) => {
    let code = `<Icon type="${type}" />`
    copy(code);
    Message.success(`${code} copied!`)
}
const handleInput = (e) => {
    let value = e.target.value;
    if (!!value) {
        let list = [];
        iconData['glyphs'].forEach(item => {
            if (item['font_class'].includes(value)) {
                list.push(item);
            }
        })
        state.iconList = list;
    } else {
        state.iconList = iconData['glyphs']
    }
}
const render = () => {
 return (<div >
                <div style={{ fontSize: '24px', margin: '30px 0 12px' }}>图标列表</div>
                <Row>
                    <Col span={6}></Col>
                    <Col span={18}>
                        <div style={{ marginBottom: '20px' }}>
                            <Input
                                size="large"
                                placeholder='在此搜索图标，点击图标可复制代码'
                                suffix={<Icon type="Icon-Form-Input-Search-Nomal" />}
                                onChange={(e) => handleInput(e)}
                            />
                        </div>
                    </Col>
                </Row>
                <Row>
                    {state.iconList.map(item => {
                        return <Col span={4} key={item.icon_id}>
                            <div class='icon-demo-list' onClick={() => copyIcon(item.font_class)}>
                                <Icon class='icon-demo-list-icon' type={item.font_class} />
                                <div class='icon-demo-list-text'>{item.font_class}</div>
                            </div>
                        </Col>
                    })}
                </Row>
            </div >)
}
</script>
