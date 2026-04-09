<template>
    <component :is="renderProcess"></component>
</template>

<script setup lang="jsx">
import { FollowProcessTimer } from '@amix/components';

const props = defineProps({
    id: {
        type: String
    }
})
const renderProcess = () => {
    return <FollowProcessTimer id={props.id}></FollowProcessTimer>
}
</script>