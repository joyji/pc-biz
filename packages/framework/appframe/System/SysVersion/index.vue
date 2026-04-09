<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {List} from 'ant-design-vue'


let _this  = getCurrentInstance().proxy

const pageSize = 10

const state = reactive({
  dataSource: [],
  loading: false,
  loadingMore: true,
  selectedVersion: null
})

let versionData = []

const loadingMoreFunc = (loading = true) => {
  if (loading) {
    state.loading = true
  }
  const newDataList = versionData.splice(0, pageSize)
  state.dataSource.push(...newDataList)
  if (versionData.length === 0) {
    state.loadingMore = false
  }
  if (loading) {
    state.loading = false
  }
}

const rowOnClick = (selected) => {
  state.selectedVersion = selected
}

onMounted(() => {
  state.loading = true
  _this.$rest
      .get('/systemVersion/querySystemVersion')
      .then((res) => {
        versionData = [...res]
        if (versionData.length > 0) {
          state.selectedVersion = versionData[0]
        }
        loadingMoreFunc(false)
      })
      .catch((e) => {
        console.log(e)
        _this.$Notify.error(langData.base.appframe.system.getDataFailed)
        state.loadingMore = false
      })
      .finally(() => {
        state.loading = false
      })
})

const renderListItem = (item) => {
  const classNameList = []
  if (item.version === state.selectedVersion?.version) {
    classNameList.push('version-list-item-selected')
  }
  return (
      <List.Item
          actions={[<Icon type={'right'}/>]}
          class={classNameList.join(' ')}
          onClick={() => {
            rowOnClick(item)
          }}
      >
        <List.Item.Meta
            title={item.version}
            description={item.publishTime}
        />
      </List.Item>
  )
}

const renderVersionDetail = () => {
  return (
      <div class="roface-version-detail">
        {
          <List
              size="small"
              header={
                <h3 class={'roface-version-detail-comment-title'}>
                  {`${state.selectedVersion?.version || ''}版本内容`}
                </h3>
              }
              dataSource={state.selectedVersion?.comment}
              renderItem={({item, index}) => {
                return (
                    <List.Item>
                      <div class={'roface-version-detail-comment'}>
                  <span class={'roface-version-detail-comment-num'}>
                    {`${index + 1}、`}
                  </span>
                        <span class={'roface-version-detail-comment-content'}>
                    {item}
                  </span>
                      </div>
                    </List.Item>
                )
              }}
          />
        }
      </div>
  )
}

const render = () => {
  return (
      <div className={'roface-system-version'}>
        <Spin spinning={state.loading}>
          <HorizontalSplit defaultSplitWidth={[20, 80]}>
            <div>
              <List
                  loading={state.loading}
                  dataSource={state.dataSource}
                  renderItem={({item}) => renderListItem(item)}
              />
              {state.loadingMore ? (
                  <div className={'loading-more-button'}>
                    <Button onClick={loadingMoreFunc}>
                      {langData.base.appframe.common.loadMore}
                    </Button>
                  </div>
              ) : null}
            </div>
            {state.selectedVersion ? (
                <div className='right-content'>
                  <Fieldset
                      legend={state.selectedVersion?.publishTime}
                      showArrow={true}
                      
                      headerType='gist'
                  >
                    {renderVersionDetail()}
                  </Fieldset>
                </div>
            ) : null}
          </HorizontalSplit>
        </Spin>
      </div>
  )
}
</script>

<style lang="less">
@import "./style/index.less";
</style>
