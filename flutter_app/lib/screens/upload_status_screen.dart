import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../services/api_service.dart';

class UploadStatusScreen extends StatefulWidget {
  final String taskId;
  final Uint8List? fileBytes;
  final String? fileName;
  final String? textContent;

  const UploadStatusScreen({
    super.key,
    required this.taskId,
    this.fileBytes,
    this.fileName,
    this.textContent,
  });

  @override
  State<UploadStatusScreen> createState() => _UploadStatusScreenState();
}

class _UploadStatusScreenState extends State<UploadStatusScreen> {
  String _statusMessage = 'Initializing...';
  bool _isUploading = true;
  bool _isSuccess = false;

  @override
  void initState() {
    super.initState();
    _startUpload();
  }

  Future<void> _startUpload() async {
    final apiService = Provider.of<ApiService>(context, listen: false);
    
    bool success = false;
    
    if (widget.textContent != null) {
      success = await apiService.submitTextTask(widget.taskId, widget.textContent!, (status) {
        setState(() {
          _statusMessage = status;
          if (status.startsWith('Error')) {
            _isUploading = false;
            _isSuccess = false;
          } else if (status == 'Success') {
            _statusMessage = 'Submission completed successfully!';
            _isUploading = false;
            _isSuccess = true;
          }
        });
      });
    } else if (widget.fileBytes != null && widget.fileName != null) {
        success = await apiService.submitTask(
          widget.taskId, 
          widget.fileBytes!, 
          widget.fileName!, 
          textContent: widget.textContent,
          onStatusUpdate: (status) {
            setState(() {
              _statusMessage = status;
              if (status.startsWith('Error')) {
                _isUploading = false;
                _isSuccess = false;
              } else if (status == 'Success') {
                _statusMessage = 'Upload completed successfully!';
                _isUploading = false;
                _isSuccess = true;
              }
            });
          },
        );
    }

    if (!success && _isUploading) {
      setState(() {
        _isUploading = false;
        _isSuccess = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Upload Status'), automaticallyImplyLeading: !_isUploading),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (_isUploading)
                const CircularProgressIndicator()
              else if (_isSuccess)
                const Icon(Icons.check_circle, color: Colors.green, size: 80)
              else
                const Icon(Icons.error, color: Colors.red, size: 80),
              
              const SizedBox(height: 24),
              Text(
                _statusMessage,
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.titleLarge,
              ),
              const SizedBox(height: 32),
              if (!_isUploading)
                ElevatedButton(
                  onPressed: () => Navigator.of(context).pop(),
                  child: const Text('Go Back'),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
