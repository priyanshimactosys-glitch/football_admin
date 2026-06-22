import React, { Component, lazy, Suspense } from 'react';
import { _Map, isResponsiveModule } from '../../Utilities/Utilities';
import PTScoreSelModalInside from './PTScoreSelModalInside';
const ReactSlidingPane = lazy(() => import('../../Component/CustomComponent/ReactSlidingPane'));

export default class PTScoreSelModal extends Component {

    constructor(props) {
        super(props);
        this.state = {
            isPaneOpen: false,
            isPaneOpenLeft: false,
            isPaneOpenBottom: true,
        }
    }
    render() {
        return (
            <div>
                <React.Fragment>
                    <Suspense fallback={<div />} ><ReactSlidingPane
                        isOpen={this.state.isPaneOpenBottom}
                        from='bottom'
                        width='100%'
                        onRequestClose={this.props.hideScoreMdl}
                        overlayClassName={isResponsiveModule(1)}
                    >
                        <PTScoreSelModalInside {...this.props} />
                    </ReactSlidingPane></Suspense>
                </React.Fragment>
            </div>
        )
    }
}
