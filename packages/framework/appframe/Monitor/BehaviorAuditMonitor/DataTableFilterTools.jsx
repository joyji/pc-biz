import { h } from 'vue';

const getFilterTemplate = (filter, rightComponent) => {
    return <div
        key={filter.code}
        style={{
            display: 'flex',
            width: '100%',
            height: '100%',
            alignItems: 'center',
            justifyContent: 'flex-start',
        }}>
        <span className={'ro-ad-container-search-label'}>{filter.name}:</span>
        {h(rightComponent, {
            style: {
                margin: 5,
                width: '100%',
                ...(rightComponent.props.style || {})
            }
        })}
    </div>
};

export default {
    getFilterTemplate,
}
