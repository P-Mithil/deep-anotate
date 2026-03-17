import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/task_model.dart';
import 'dart:io';
import 'package:flutter/foundation.dart';

class ApiService {
  // Replace with your local machine's IP address if testing on physical device
  // If using Android emulator, 10.0.2.2 points to localhost
  static String get baseUrl {
    if (kIsWeb) {
      return 'http://127.0.0.1:3000';
    }
    if (Platform.isAndroid) {
      return 'http://10.0.2.2:3000';
    }
    // Using 127.0.0.1 for Windows/Desktop testing
    return 'http://127.0.0.1:3000';
  } 

  Future<List<TaskModel>> getTasks() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/tasks'));
      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.map((json) => TaskModel.fromJson(json)).toList();
      } else {
        throw Exception('Failed to load tasks');
      }
    } catch (e) {
      throw Exception('Error fetching tasks: $e');
    }
  }

  Future<bool> submitTask(String taskId, Uint8List fileBytes, String fileName, {String? textContent, required Function(String) onStatusUpdate}) async {
    try {
      onStatusUpdate('Uploading...');
      
      var request = http.MultipartRequest('POST', Uri.parse('$baseUrl/submission'));
      request.fields['task_id'] = taskId;
      if (textContent != null) {
        request.fields['text_content'] = textContent;
      }
      
      final multipartFile = http.MultipartFile.fromBytes(
        'file', 
        fileBytes,
        filename: fileName,
      );
      
      request.files.add(multipartFile);

      var streamedResponse = await request.send();
      var response = await http.Response.fromStream(streamedResponse);

      if (response.statusCode == 201) {
        onStatusUpdate('Success');
        return true;
      } else {
        onStatusUpdate('Error: ${response.body}');
        return false;
      }
    } catch (e) {
      onStatusUpdate('Error: $e');
      return false;
    }
  }

  Future<bool> submitTextTask(String taskId, String textContent, Function(String) onStatusUpdate) async {
    try {
      onStatusUpdate('Submitting text...');
      final response = await http.post(
        Uri.parse('$baseUrl/submission/text'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({
          'task_id': taskId,
          'text_content': textContent,
        }),
      );

      if (response.statusCode == 201) {
        onStatusUpdate('Success');
        return true;
      } else {
        onStatusUpdate('Error: ${response.body}');
        return false;
      }
    } catch (e) {
      onStatusUpdate('Error: $e');
      return false;
    }
  }
}
