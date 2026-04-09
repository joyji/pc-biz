<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { Button } from 'ant-design-vue';
import { Icon } from '@amix/components';
import { debounce } from 'lodash-es'
const _this = getCurrentInstance().proxy;
const attrs = useAttrs();
// console.log(attrs);
const props = defineProps({
    disabled: Boolean,
    name: String,
    onClick: Function,
    id: String,
})
const state = reactive({

});


const render = () => {
    if (props.name.includes('保存') || props.name.includes('暂存')) {
        return (<Button
            class={`ro-workflow-btn-success ${props.disabled&&'ro-workflow-btn-disabled'}`}
            onClick={debounce(props.onClick,800,{leading:true,trailing:false})}

            key={props.id}
            disabled={props.disabled}>
            {props.name}
        </Button>)
    }
    if (props.name.includes('作废')) {
        return (<Button
            class={`ro-workflow-btn-abolish ${props.disabled&&'ro-workflow-btn-disabled'}`}
            onClick={debounce(props.onClick,800,{leading:true,trailing:false})}
            key={props.id}
            disabled={props.disabled}>
            {props.name}
        </Button>)
    }
    if (props.name.includes('提交') || props.name.includes('批准')) {
        return (<Button
            class={props.disabled&&'ro-workflow-btn-disabled'}
            onClick={debounce(props.onClick,800,{leading:true,trailing:false})}

            key={props.id}
            type={'primary'}
            disabled={props.disabled}>
            {props.name}
        </Button>)
    }
    if (props.name==='查看流程') {
        return (<Button
            onClick={debounce(props.onClick,800,{leading:true,trailing:false})}
            key={props.id}
            type={'link'}
            icon={<Icon type='gy-fold-2' />}
            disabled={props.disabled}>
            {props.name}
        </Button>)
    }
    if (props.name==='相关流程') {
        return (<Button
            onClick={debounce(props.onClick,800,{leading:true,trailing:false})}
            key={props.id}
            type={'link'}
            icon={<Icon type='xiangguanliucheng'/>}
            disabled={props.disabled}>
            {props.name}
        </Button>)
    }

    let icon = ''
    if (props.name.includes('征求他人意见')) {
        icon = 'gy-transfer-2'
    }
    if (props.name.includes('转他人处理')) {
        icon = 'gy-transfer'
    } if (props.name.includes('退回')) {
        icon = 'gy-back'
    } if (props.name.includes('否决')) {
        icon = 'gy-reject'
    }
    return (<Button
        class={`ro-workflow-btn-ghost ${props.disabled&&'ro-workflow-btn-disabled'}`}
        onClick={debounce(props.onClick,800,{leading:true,trailing:false})}
        icon ={icon&&<Icon type={icon}/>}
        key={props.id}
        disabled={props.disabled}>
        {props.name}
    </Button>
    )
}
</script>
<style lang='less'></style>
