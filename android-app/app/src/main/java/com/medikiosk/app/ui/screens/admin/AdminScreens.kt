package com.medikiosk.app.ui.screens.admin

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.medikiosk.app.ui.theme.*
import com.medikiosk.app.ui.viewmodel.AdminViewModel

@Composable
fun AdminDashboardScreen(viewModel: AdminViewModel) {
    val uiState by viewModel.uiState.collectAsState()
    var activeTab by remember { mutableIntStateOf(0) } // 0: Analytics, 1: Users & Roles, 2: Audit & System

    LaunchedEffect(Unit) {
        viewModel.loadAll()
    }

    Column(modifier = Modifier.fillMaxSize()) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text("Hospital Admin Analytics", fontSize = 22.sp, fontWeight = FontWeight.Black)
                Text("Live metrics from Supabase PostgreSQL", fontSize = 12.sp, color = TextSecondary)
            }
            IconButton(onClick = viewModel::loadAll) {
                Icon(Icons.Default.Refresh, contentDescription = "Refresh", tint = TealPrimary)
            }
        }

        if (uiState.isLoading) {
            LinearProgressIndicator(modifier = Modifier.fillMaxWidth(), color = TealPrimary)
        }

        if (!uiState.errorMessage.isNullOrBlank()) {
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = UrgentRedBg,
                border = BorderStroke(1.dp, UrgentRed),
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 4.dp).fillMaxWidth()
            ) {
                Text(uiState.errorMessage!!, color = UrgentRed, fontSize = 12.sp, modifier = Modifier.padding(10.dp))
            }
        }

        TabRow(selectedTabIndex = activeTab) {
            Tab(selected = activeTab == 0, onClick = { activeTab = 0 }, text = { Text("Analytics") })
            Tab(selected = activeTab == 1, onClick = { activeTab = 1 }, text = { Text("Users & Roles") })
            Tab(selected = activeTab == 2, onClick = { activeTab = 2 }, text = { Text("Audit & Status") })
        }

        when (activeTab) {
            0 -> {
                val stats = uiState.stats
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        AdminKpiCard("Total Patients", "${stats.totalPatients}", TextPrimary, Modifier.weight(1f))
                        AdminKpiCard("Today's Intakes", "${stats.todayPatients}", TealPrimary, Modifier.weight(1f))
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        AdminKpiCard("Completed Intakes", "${stats.completedIntakes}", SuccessGreen, Modifier.weight(1f))
                        AdminKpiCard("Pending Consults", "${stats.pendingConsultations}", AyushAmber, Modifier.weight(1f))
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        AdminKpiCard("Urgent Alerts", "${stats.urgentAlerts}", UrgentRed, Modifier.weight(1f))
                        AdminKpiCard("Active Doctors", "${stats.activeDoctors}", BlueAccent, Modifier.weight(1f))
                    }

                    // Department Breakdown
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = WhiteSurface,
                        border = BorderStroke(1.dp, SlateBorder),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("Department Volume", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                            val maxDept = (stats.departmentBreakdown.maxOfOrNull { it.count } ?: 1).coerceAtLeast(1)
                            if (stats.departmentBreakdown.isEmpty()) {
                                Text("No patient records in database yet.", fontSize = 12.sp, color = TextSecondary)
                            } else {
                                stats.departmentBreakdown.forEach { item ->
                                    Column {
                                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                            Text(item.department, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                            Text("${item.count}", fontSize = 12.sp, fontWeight = FontWeight.Black)
                                        }
                                        LinearProgressIndicator(
                                            progress = { item.count.toFloat() / maxDept },
                                            modifier = Modifier.fillMaxWidth().height(8.dp),
                                            color = TealPrimary
                                        )
                                    }
                                }
                            }
                        }
                    }

                    // Language Breakdown
                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = WhiteSurface,
                        border = BorderStroke(1.dp, SlateBorder),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("Language Distribution", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                            val maxLang = (stats.languageDistribution.maxOfOrNull { it.count } ?: 1).coerceAtLeast(1)
                            if (stats.languageDistribution.isEmpty()) {
                                Text("No language metrics recorded yet.", fontSize = 12.sp, color = TextSecondary)
                            } else {
                                stats.languageDistribution.forEach { item ->
                                    Column {
                                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                            Text(item.language.uppercase(), fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                            Text("${item.count}", fontSize = 12.sp, fontWeight = FontWeight.Black)
                                        }
                                        LinearProgressIndicator(
                                            progress = { item.count.toFloat() / maxLang },
                                            modifier = Modifier.fillMaxWidth().height(8.dp),
                                            color = BlueAccent
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
            1 -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize().padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    if (uiState.users.isEmpty()) {
                        item {
                            Text("No registered profiles found.", fontSize = 13.sp, color = TextSecondary)
                        }
                    } else {
                        items(uiState.users, key = { it.id }) { profile ->
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = WhiteSurface,
                                border = BorderStroke(1.dp, SlateBorder),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column {
                                            Text(profile.fullName, fontWeight = FontWeight.Bold)
                                            Text("${profile.role.uppercase()} • ${profile.department}", fontSize = 11.sp, color = TextSecondary)
                                        }
                                        Switch(
                                            checked = profile.isActive,
                                            onCheckedChange = { active ->
                                                viewModel.updateUserRole(profile.id, null, active)
                                            }
                                        )
                                    }
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        listOf("patient", "doctor", "admin").forEach { roleOpt ->
                                            FilterChip(
                                                selected = profile.role == roleOpt,
                                                onClick = { viewModel.updateUserRole(profile.id, roleOpt, null) },
                                                label = { Text(roleOpt.replaceFirstChar { it.uppercase() }) }
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
            2 -> {
                LazyColumn(
                    modifier = Modifier.fillMaxSize().padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    item {
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color(0xFF0F172A),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text("SYSTEM STATUS", color = Color(0xFF5EEAD4), fontWeight = FontWeight.Black, fontSize = 12.sp)
                                Text("Backend: ${uiState.health.status.ifBlank { "Checking..." }}", color = Color.White, fontSize = 13.sp)
                                Text("Supabase PostgreSQL: ${if (uiState.health.supabaseConfigured) "Connected" else "Not Configured"}", color = Color.White, fontSize = 13.sp)
                                Text("Gemini AI Engine: ${if (uiState.health.hasGeminiKey) "Active (Server-Side)" else "Rule-Based Fallback"}", color = Color.White, fontSize = 13.sp)
                            }
                        }
                    }
                    item {
                        Text("Recent Audit Logs", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp, modifier = Modifier.padding(top = 6.dp))
                    }
                    items(uiState.auditLogs, key = { it.id }) { log ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = WhiteSurface,
                            border = BorderStroke(1.dp, SlateBorder),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Text(log.action, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                Text("${log.entityType} • ${log.entityId} • ${log.createdAt}", fontSize = 11.sp, color = TextSecondary)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AdminKpiCard(title: String, value: String, color: Color, modifier: Modifier = Modifier) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(18.dp),
        color = WhiteSurface,
        border = BorderStroke(1.dp, SlateBorder)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Text(title, fontSize = 11.sp, color = TextSecondary, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(4.dp))
            Text(value, fontSize = 24.sp, fontWeight = FontWeight.Black, color = color)
        }
    }
}
