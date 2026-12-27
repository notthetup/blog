/*
The MIT License (MIT)

Copyright (c) 2014 Chinmay Pendharkar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

(function(){
    window.addEventListener('load', function(){

        var irLength = 256;

        var origBtn = document.getElementById('original');
        var hallBtn = document.getElementById('hall');
        var stairwellBtn = document.getElementById('stairwell');
        var stopBtn = document.getElementById('stop');

        window.AudioContext = window.AudioContext || window.webkitAudioContext
        var audioContext = new AudioContext();

        var hallIR, stairwellIR;
        var bufferStarted = false;

        var convolver;
        var bufferNode = audioContext.createBufferSource();

        bufferNode.loop = true;

        origBtn.addEventListener('click', buttonPressed);
        hallBtn.addEventListener('click', buttonPressed);
        stairwellBtn.addEventListener('click', buttonPressed);
        stopBtn.addEventListener('click', buttonPressed);


        function buttonPressed(event){

            if (bufferNode.buffer == null)
                return;

            bufferNode.disconnect();
            if (convolver) convolver.disconnect();
            stopBtn.disabled = event.target === stopBtn;
            if (stopBtn.disabled) return;

            audioContext.resume();
            if (event.target === origBtn) {
                bufferNode.connect(audioContext.destination);
            } else {
                convolver = audioContext.createConvolver();
                convolver.buffer = event.target === hallBtn ? hallIR : stairwellIR;
                bufferNode.connect(convolver);
                convolver.connect(audioContext.destination);
            }
            if (!bufferStarted) {
                bufferNode.start();
                bufferStarted = true;
            }
        }

        GetAudioFromURL("./gun.mp3", function(err, buffer){
            if (!err){
                bufferNode.buffer = buffer;
                origBtn.disabled = false;
            }else
            console.log(err);
        }, null, audioContext);

        GetAudioFromURL("./hallIR.wav", function(err, buffer){
            if (!err){
                hallIR = buffer;
                hallBtn.disabled = false;
            }else
            console.log(err);
        }, null, audioContext);

        GetAudioFromURL("./stairwellIR.wav", function(err, buffer){
            if (!err){
                stairwellIR = buffer;
                stairwellBtn.disabled = false;
            }else
            console.log(err);
        }, null, audioContext);


        function GetAudioFromURL(URL, onLoadCallback, onProgressCallback, audioContext){
            if (!audioContext){
                window.AudioContext = window.AudioContext || window.webkitAudioContext
                audioContext = new AudioContext();
            }
            var request = new XMLHttpRequest();
            request.open('GET', URL, true);
            request.responseType = 'arraybuffer';
            request.onload = function () {
                audioContext.decodeAudioData(request.response, function(buffer){
                    if (typeof onLoadCallback === 'function')
                        onLoadCallback(null, buffer);
                },function (){
                    if (typeof onLoadCallback === 'function')
                        onLoadCallback(new Error("Decoding Error"), null);
                });
            };
            request.onerror = function(){
                if (typeof onLoadCallback === 'function')
                    onLoadCallback(new Error("Loading Error"), null);
            }
            request.onprogress = function(event){
                if (typeof onProgressCallback === 'function'){
                    onProgressCallback(event);
                }
            }
            request.send();
        }
    })
})();


