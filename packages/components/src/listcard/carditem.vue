<template>
    <component :is="_render" />
</template>
<script setup lang="jsx">
import { Col, Form, Row } from 'ant-design-vue';
import { getCurrentInstance, inject, onMounted, reactive, onUnmounted } from 'vue';
import * as Components from '../index';
const AutoTooltip = Components.AutoTooltip
const { _prefix } = inject('GLOBAL_CONFIG', {})
const debounce = (fn, delay) => {
    let timer = null;
    return () => {
        const context = this,
            args = arguments;
        clearTimeout(timer);
        timer = setTimeout(() => {
            fn.apply(context, args);
        }, delay);
    };
};
const props = defineProps({
    record: Object,
    columns: Array,
    compare: Boolean,
    labelW: {
        type: [Number, String],
        default: '160px'
    },
    majorKey: String,
    dicts: Object
})
const state = reactive({
    _cols: 0
})
const _this = getCurrentInstance().proxy
const cardCompare = inject('cardCompare')
const formInst = ref(null)
const getComponent = (formatInfo, v) => {
    const Com = Components[formatInfo['elementUIHint']['editStyle']];
    const options = props.dicts[formatInfo.code];
    const title = v && options && options.length > 0 ? options.find(fd => fd.code === v)['name'] : v;
    return (
        <AutoTooltip title={title}>
            <Com value={v} item={formatInfo} {...formatInfo['elementUIHint']} options={options} reading listcard />
        </AutoTooltip>
    );
};
onMounted(() => {
    if (props.compare) {
        fuc()
    }
    window.addEventListener('resize', debounce(fuc, 150));
})
onUnmounted(() => {
    props.compare && window.removeEventListener('resize', fuc);
})
const fuc = () => {
    formInst.value?.clientWidth && (state._cols = Math.floor(formInst.value.clientWidth / 260))
};
const _render = () => {
    const diffKs = cardCompare.diffDataSource && Object.keys(cardCompare.diffDataSource) || [];

    const formItemLayout = {
        labelCol: {
            span: '15%', offset: 0
        },
        wrapperCol: {
            span: '80%', pull: 0
        },
    };
    const cardInfo = props.columns.map(item => {
        if (diffKs.includes(props.record[props.majorKey]) && (typeof cardCompare.diffDataSource[props.record[props.majorKey]] === 'boolean' || cardCompare.diffDataSource[props.record[props.majorKey]]?.includes(item.code))) {
            return {
                required: item.elementUIHint.required, name: item.name, code: item.code,
                bgtip: true, value: getComponent(item, props.record[item.code]), __value__: props.record[item.code]
            };
        }
        return {
            required: item.elementUIHint.required, name: item.name, code: item.code,
            bgtip: false, value: getComponent(item, props.record[item.code]), __value__: props.record[item.code]
        };
    });
    if (state._cols > 0 && true) {
        const _cardInfo = [];
        cardInfo.forEach((each, index) => {
            if (index % state._cols === 0) {
                _cardInfo.push([each]);
            } else {
                _cardInfo[_cardInfo.length - 1].push(each);
            }
        });
        return (
            <div class={`${_prefix}-carditem`} ref={formInst}>
                {
                    _cardInfo.map(cat => {
                        return (
                            <Row style={{ width: '88%', margin: 'auto', paddingLeft: '40px' }}>
                                {
                                    cat.map(it => {
                                        const value = it?.bgtip ? <span class={`${_prefix}-carditem-form-item-text ${_prefix}-carditem-form-item-texttip`} >{it.value}</span> : <span class={`${_prefix}-carditem-form-item-text`} >{it.value}</span>;
                                        // const stls = it?.bgtip ? {color:'#ef1616',padding:'5px',marginLeft:'9px'} : {padding:'5px',marginLeft:'9px'};
                                        return (
                                            <Col span={24 / state._cols} style={{ display: 'flex', alignItems: 'center', height: '42px' }}>
                                                <AutoTooltip title={it.name}>
                                                    <span
                                                        style={{
                                                            position: 'relative',
                                                            display: 'inline-block',
                                                            width: props.labelW,
                                                            textAlign: 'right',
                                                            overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis',
                                                            height: '26px',
                                                            // color: it?.bgtip?'white':'black'
                                                        }}
                                                    >
                                                        <span style={{ position: 'absolute', top: '2px', width: '5px', height: '5px', fontSize: '16px', color: 'red' }}>{it.required ? '*' : ''}</span>
                                                        <span style={{ padding: '5px', marginLeft: '9px' }}>{it.name + ': '}</span></span>
                                                </AutoTooltip>
                                                <AutoTooltip title={it.__value__}>
                                                    {/* <span class={`ro-carditem-form-item-text`}>{it.value}</span> */}
                                                    {value}
                                                </AutoTooltip>
                                            </Col>
                                        );
                                    })
                                }
                            </Row>
                        );
                    })
                }
            </div>
        );
    }
    return (
        <div class={`${_prefix}-carditem`} ref={formInst}>
            <Form
                layout="inline"
                {...formItemLayout}
                class={`${_prefix}-carditem-form`}
                labelAlign="right"
            >
                {
                    cardInfo.map((item, index) => {
                        const value = item?.bgtip ? <span class={`${_prefix}-carditem-form-item-text ${_prefix}-carditem-form-item-texttip`} >{item.value}</span> : <span class={`${_prefix}-carditem-form-item-text`} >{item.value}</span>;
                        return (
                            <Form.Item
                                key={item.code}
                                label={<>{item.name + ':'}</>}
                                class={`${_prefix}-carditem-form-item`}
                                name={item.code}
                            >
                                {value}
                            </Form.Item>
                        );
                    })
                }
            </Form>
        </div>
    );
}
</script>
