<template>
    <component :is="renderPdfViewer"></component>
</template>
<script setup lang="jsx">
import Iframe from '../iframe';

const COMPONENT_NAME = 'RoPdfViewer'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
    file: String,
})
const getObjectURL = (file) => {
    let binaryData = [];
    binaryData.push(file);
    let url = null;
    if (window.createObjectURL !== undefined) { // basic
        url = window.createObjectURL(new Blob(binaryData, { type: 'application/pdf' }));
    } else if (window.webkitURL !== undefined) { // webkit or chrome
        try {
            url = window.webkitURL.createObjectURL(new Blob(binaryData, { type: 'application/pdf' }));
        } catch (error) {
            alert(error);
        }
    } else if (window.URL !== undefined) { // mozilla(firefox)
        try {
            url = window.URL.createObjectURL(new Blob(binaryData, { type: 'application/pdf' }));
        } catch (error) {
            alert(error);
        }
    }
    return url;
}
const renderPdfViewer = () => {
    if (props.file) {
        const fullURL = window.location.origin + '/asset/pdfjs/web/viewer.html?file=' +
            encodeURIComponent(getObjectURL(props.file));
        return (<Iframe url={fullURL}/>);
    } else {
        return null;
    }
}
</script>
