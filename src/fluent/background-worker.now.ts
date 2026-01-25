import { RestApi, ScriptInclude } from '@servicenow/sdk/core'

/**
 * Script Include for Background Worker Logic
 * Wraps execution with GlideExecutionTracker for status monitoring.
 */
ScriptInclude({
    $id: Now.ID['bg-worker-script'],
    name: 'BackgroundWorkerScript',
    apiName: 'x_cmdb_explorer.BackgroundWorkerScript',
    script: script`
        var BackgroundWorkerScript = Class.create();
        BackgroundWorkerScript.prototype = {
            initialize: function() {},

            /**
             * The main processing function called by the worker.
             * @param {string} trackerId - The system ID of the execution tracker.
             */
            process: function(trackerId) {
                var tracker = new GlideExecutionTracker(trackerId);
                tracker.run(); // Starts the tracker

                try {
                    tracker.setMaxProgress(100);
                    tracker.updatePercentComplete(0);
                    tracker.updateMessage("Starting background process...");
                    
                    // Simulate work with steps
                    for (var i = 1; i <= 10; i++) {
                        // Simulate delay (in a real scenario this would be actual work)
                        var waitTime = 1000; // 1 second
                        var start = new Date().getTime();
                        while (new Date().getTime() < start + waitTime); 

                        var percent = i * 10;
                        tracker.updatePercentComplete(percent);
                        tracker.updateMessage("Processing step " + i + " of 10...");
                    }
                    
                    tracker.updateMessage("Background process completed successfully.");
                    tracker.success("Completed");
                } catch (e) {
                    tracker.fail("Error: " + e.message);
                }
            },

            type: 'BackgroundWorkerScript'
        };
    `,
    active: true,
    clientCallable: false,
    accessibleFrom: 'package_private'
});

/**
 * REST API for Background Worker Management
 * - Start worker
 * - Poll status
 */
RestApi({
    $id: Now.ID['bg-worker-api'],
    name: 'Background Worker API',
    service_id: 'bg_worker',
    consumes: 'application/json',
    routes: [
        {
            $id: Now.ID['bg-worker-start'],
            name: 'start',
            path: '/start',
            method: 'POST',
            script: script`
                (function process( /*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
                    try {
                        var worker = new GlideScriptedHierarchicalWorker();
                        worker.setProgressName("CMDB Background Task");
                        
                        worker.setScriptIncludeName("x_cmdb_explorer.BackgroundWorkerScript"); 
                        worker.setScriptIncludeMethod("process");
                        
                        worker.start(); 
                        
                        var trackerId = worker.getProgressID();

                        response.setStatus(200);
                        response.setBody({
                            message: "Worker started",
                            trackerId: trackerId
                        });
                    } catch (e) {
                        gs.info("Error starting worker: " + e.message);
                        response.setStatus(500);
                        response.setBody({
                            error: "Failed to start worker: " + e.message
                        });
                    }
                })(request, response);
            `
        },
        {
            $id: Now.ID['bg-worker-status'],
            name: 'status',
            path: '/status/:trackerId',
            method: 'GET',
            script: script`
                (function process( /*RESTAPIRequest*/ request, /*RESTAPIResponse*/ response) {
                    var trackerId = request.pathParams.trackerId;
                    
                    if (!trackerId) {
                        response.setStatus(400);
                        response.setBody({ error: "trackerId is required" });
                        return;
                    }

                    try {
                        var grTracker = new GlideRecord('sys_execution_tracker');
                        if (grTracker.get(trackerId)) {
                            response.setStatus(200);
                            response.setBody({
                                state: grTracker.getValue('state'), // 0=Pending, 1=Running, 2=Successful, 3=Failed, 4=Cancelled
                                percent_complete: parseInt(grTracker.getValue('percent_complete'), 10),
                                message: grTracker.getValue('message'),
                                result: grTracker.getValue('result_data'), // Usually JSON or text
                                updated_on: grTracker.getValue('sys_updated_on')
                            });
                        } else {
                            response.setStatus(404);
                            response.setBody({ error: "Tracker not found" });
                        }
                    } catch (e) {
                        response.setStatus(500);
                        response.setBody({ error: "Error fetching status: " + e.message });
                    }
                })(request, response);
            `
        }
    ]
});
