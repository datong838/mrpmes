
void FUN_00a04590(int param_1)

{
  double dVar1;
  char cVar2;
  int *piVar3;
  LPCSTR lpText;
  HWND hWnd;
  int iVar4;
  undefined4 unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 unaff_EDI;
  undefined4 *in_FS_OFFSET;
  float10 in_ST0;
  float10 fVar5;
  undefined1 local_5c [4];
  undefined4 local_58;
  undefined4 local_54;
  undefined4 local_50;
  undefined4 local_4c;
  undefined1 *local_48;
  undefined2 local_44;
  undefined2 uStackY_42;
  LPCSTR lpCaption;
  undefined1 *puVar6;
  undefined4 local_30;
  undefined1 *local_2c;
  undefined1 *puStack_28;
  undefined4 uStack_24;
  undefined1 *local_20;
  undefined1 *local_1c;
  undefined4 local_c;
  int local_8;
  
  local_1c = &stack0xfffffffc;
  iVar4 = 0xb;
  do {
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  local_20 = &LAB_00a04820;
  uStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_24;
  puStack_28 = (undefined1 *)0xa045c5;
  local_8 = param_1;
  cVar2 = FUN_00a0300c(*(undefined4 *)PTR_DAT_00a7e080,&local_c,&stack0xfffffff0);
  if (cVar2 != '\0') {
    puStack_28 = (undefined1 *)0xa045db;
    piVar3 = (int *)FUN_004ee5e0(PTR_PTR_004ed128,1,0);
    puStack_28 = (undefined1 *)0xa045e8;
    FUN_004096bc(local_c,&local_30);
    puStack_28 = (undefined1 *)0xa045f8;
    FUN_00404b98(&stack0xffffffec,
                 " select meterId,meterName,meterType  from  energyMeterCata  where meterId=",
                 local_30);
    local_2c = &LAB_00a04797;
    local_30 = *in_FS_OFFSET;
    *in_FS_OFFSET = &local_30;
    puVar6 = &stack0xffffffc0;
    puStack_28 = &stack0xfffffffc;
    FUN_00405134(&local_44,unaff_ESI);
    FUN_0093da20(*(undefined4 *)PTR_DAT_00a7df00,CONCAT22(uStackY_42,local_44),1);
    FUN_004efe48(piVar3,&stack0xffffffc0);
    iVar4 = (**(code **)(*piVar3 + 0x14c))();
    if (iVar4 == 0) {
      lpCaption = (LPCSTR)0x30;
      local_44 = (undefined2)unaff_EBX;
      uStackY_42 = (undefined2)((uint)unaff_EBX >> 0x10);
      local_48 = &LAB_00a048c0;
      local_4c = 0xa0465f;
      FUN_00404c0c(&local_48,3);
      lpText = (LPCSTR)FUN_00404d44(local_48);
      hWnd = (HWND)FUN_00458330(local_8);
      local_44 = 0x4676;
      uStackY_42 = 0xa0;
      MessageBoxA(hWnd,lpText,lpCaption,(UINT)puVar6);
      *in_FS_OFFSET = local_30;
    }
    else {
      FUN_009184f8(*(undefined4 *)PTR_DAT_00a7df00,local_c,&local_1c);
      FUN_004048e8(local_8 + 0x350,local_c);
      FUN_00451ab8(*(undefined4 *)(local_8 + 0x304),unaff_EBX);
      piVar3 = (int *)FUN_004bff80(piVar3,"meterType");
      (**(code **)(*piVar3 + 0x60))(piVar3,&local_50);
      FUN_004095b4(local_50,&local_4c);
      FUN_00451ab8(*(undefined4 *)(local_8 + 0x310),local_4c);
      FUN_00451ab8(*(undefined4 *)(local_8 + 0x31c),local_1c);
      FUN_00451ab8(*(undefined4 *)(local_8 + 800),unaff_EDI);
      FUN_00451ab8(*(undefined4 *)(local_8 + 0x344),0);
      local_44 = 0x4732;
      uStackY_42 = 0xa0;
      FUN_004a220c(*(undefined4 *)(local_8 + 0x2fc));
      dVar1 = (double)in_ST0;
      local_48 = SUB84(dVar1,0);
      local_44 = (undefined2)((ulonglong)dVar1 >> 0x20);
      uStackY_42 = (undefined2)((ulonglong)dVar1 >> 0x30);
      local_4c = 0xa04741;
      FUN_0040cd28(&local_54);
      local_44 = 0x4755;
      uStackY_42 = 0xa0;
      cVar2 = FUN_00a03bc0(local_8,*(undefined4 *)(local_8 + 0x350),local_54);
      if (cVar2 != '\0') {
        fVar5 = (float10)(double)CONCAT44(puStack_28,local_2c);
        local_4c = SUB104(fVar5,0);
        local_48 = (undefined1 *)((unkuint10)fVar5 >> 0x20);
        local_44 = (undefined2)((unkuint10)fVar5 >> 0x40);
        local_50 = 0xa0476b;
        FUN_0040b740(&local_58);
        local_44 = 0x477c;
        uStackY_42 = 0xa0;
        FUN_00451ab8(*(undefined4 *)(local_8 + 0x344),local_58);
      }
      local_44 = 0x478d;
      uStackY_42 = 0xa0;
      (**(code **)(**(int **)(local_8 + 0x328) + 0xc0))();
      *in_FS_OFFSET = local_30;
    }
  }
  puVar6 = local_1c;
  *in_FS_OFFSET = uStack_24;
  local_1c = &LAB_00a04827;
  local_20 = (undefined1 *)0xa047fa;
  FUN_004048b8(local_5c,6,puVar6);
  local_20 = (undefined1 *)0xa04802;
  FUN_00404fb0(&local_44);
  local_20 = (undefined1 *)0xa0480a;
  FUN_00405b6c(&stack0xffffffc0);
  local_20 = (undefined1 *)0xa04812;
  FUN_00404894(&local_30);
  local_20 = (undefined1 *)0xa0481f;
  FUN_004048b8(&local_20,6);
  return;
}

