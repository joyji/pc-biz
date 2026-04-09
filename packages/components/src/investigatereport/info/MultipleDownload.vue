<template>
    <component :is="renderMultipleDownload"/>
</template>

<script setup lang="jsx">
import { Popconfirm } from 'ant-design-vue'
import { Download, Icon } from '../../index'
const props = defineProps({
  readOnly: Boolean,
  onDeleteDownloadDataItem: Function,
  dataSource: Array,
  isTable: Boolean
})
const attrs = useAttrs()
const getDeleteComponent = (item) => {
  // 只读或者无删除事件不展示删除图标
  if (props.readOnly || !props.onDeleteDownloadDataItem) {
    return <span>;</span>
  }
  return (
            <Popconfirm
                title="确认删除吗?"
                okText="确认"
                cancelText="取消"
                onConfirm={() => onConfirmDelete(item)}
            >
                <a>
                    <Icon style={{ color: 'red', fontSize: '8px' }} type="close-circle" />
                </a>
            </Popconfirm>
  )
}

const onConfirmDelete = (item) => {
  props.onDeleteDownloadDataItem && props.onDeleteDownloadDataItem(item.action)
}

const renderMultipleDownload = () => {
  return <div class='multiple-download'>
        {
            props.dataSource.map((item, index) => {
              if (props.isTable) {
                return <div key={item.action} class='download-div'>
                        <Download
                            {...props}
                            {...attrs}
                            disabled={props.readOnly}
                            name={item.name}
                            action={item.action}
                        />
                        {getDeleteComponent(item)}
                        <br/>
                    </div>
              } else {
                return <div class='download-div' key={item.action}>
                        <Download
                            {...props}
                            {...attrs}
                            disabled={props.readOnly}
                            name={item.name}
                            action={item.action}
                        />
                        {getDeleteComponent(item)}
                    </div>
              }
            })
        }
        </div>
}
</script>

<style lang="less" scoped>
 @import url('./style/index.less');
</style>
