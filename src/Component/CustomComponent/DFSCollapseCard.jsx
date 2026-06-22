import React from "react";
import { Panel } from "react-bootstrap";


const DFSCollapseCard = () => {

    return (
                <div className="transparent-header web-container tab-two-height pb0 DFS-tour-lobby">
                    <Panel id="collapsible-panel-example-2">
                        <Panel.Heading>
                            <Panel.Title toggle>
                                1
                            </Panel.Title>
                        </Panel.Heading>
                        <Panel.Collapse>
                            <Panel.Body>
                                111

                            </Panel.Body>
                        </Panel.Collapse>
                    </Panel>
                </div>
    )
}

export default DFSCollapseCard;