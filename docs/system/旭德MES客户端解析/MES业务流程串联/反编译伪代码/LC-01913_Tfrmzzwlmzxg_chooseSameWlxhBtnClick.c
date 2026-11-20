
void chooseSameWlxhBtnClick(int param_1)

{
  char cVar1;
  HWND pHVar2;
  int *piVar3;
  int iVar4;
  int *piVar5;
  int iVar6;
  int *in_FS_OFFSET;
  undefined1 uVar7;
  undefined4 uStackY_64;
  undefined4 uStackY_60;
  undefined *puStackY_5c;
  undefined *puStackY_58;
  undefined *puStackY_54;
  undefined *puStackY_50;
  undefined *puStackY_4c;
  undefined4 in_stack_ffffffb8;
  undefined1 *puVar8;
  LPCSTR pCVar9;
  undefined4 uVar10;
  LPCSTR pCVar11;
  UINT UVar12;
  undefined1 *puVar13;
  undefined1 *puStack_2c;
  undefined1 *puStack_28;
  undefined1 *puStack_24;
  undefined1 *puStack_20;
  undefined1 *puStack_1c;
  undefined *puStack_c;
  int iStack_8;
  
  puStack_1c = &stack0xfffffffc;
  puVar13 = &stack0xfffffffc;
  iVar6 = 0xc;
  do {
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  puStack_20 = &LAB_008012a1;
  puStack_24 = (undefined1 *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_24;
  puStack_28 = &stack0xffffffec;
  puStack_2c = &stack0xffffffe8;
  iStack_8 = param_1;
  cVar1 = FUN_005b89a8(*(undefined4 *)PTR_DAT_00a7d680,&puStack_c,&stack0xfffffff0);
  uVar7 = cVar1 == '\0';
  if (!(bool)uVar7) {
    FUN_004095b4(puStack_c,&puStack_24);
    FUN_00409344(puStack_24,&puStack_20);
    puVar8 = puStack_20;
    FUN_00451a88(*(undefined4 *)(iStack_8 + 0x528),&stack0xffffffd0);
    FUN_004095b4(puVar8,&puStack_2c);
    uVar10 = 0x80108a;
    FUN_00409344(puStack_2c,&puStack_28);
    FUN_00404c90(puVar8,puStack_28);
    if ((bool)uVar7) {
      UVar12 = 0x30;
      pCVar11 = &DAT_008012b0;
      pCVar9 = &DAT_008012b8;
      pHVar2 = (HWND)FUN_00458330(iStack_8);
      MessageBoxA(pHVar2,pCVar9,pCVar11,UVar12);
    }
    else {
      piVar3 = (int *)FUN_004ee5e0(PTR_PTR_004ed128,1,0);
      FUN_004096bc(puStack_c,&stack0xffffffcc);
      FUN_00404b98(&puStack_1c," select a.sameWlxh  from wlmz a   where a.wlxh= ",uVar10);
      iVar6 = *in_FS_OFFSET;
      *in_FS_OFFSET = (int)&stack0xffffffc8;
      puVar8 = &stack0xffffffbc;
      FUN_00405134(&stack0xffffffb8,puStack_1c);
      FUN_0093da20(*(undefined4 *)PTR_DAT_00a7df00,in_stack_ffffffb8,1);
      FUN_004efe48(piVar3,&stack0xffffffbc);
      iVar4 = (**(code **)(*piVar3 + 0x14c))();
      if (iVar4 == 0) {
        pCVar11 = (LPCSTR)0x30;
        puStackY_4c = puStack_c;
        puStackY_50 = &DAT_00801350;
        puStackY_54 = (undefined *)0x801146;
        FUN_00404c0c(&puStackY_4c,3);
        pCVar9 = (LPCSTR)FUN_00404d44(puStackY_4c);
        pHVar2 = (HWND)FUN_00458330(iStack_8);
        puStackY_4c = (undefined *)0x80115d;
        MessageBoxA(pHVar2,pCVar9,pCVar11,(UINT)puVar8);
        *in_FS_OFFSET = iVar6;
      }
      else {
        piVar5 = (int *)FUN_004bff80(piVar3,"sameWlxh");
        (**(code **)(*piVar5 + 0x60))(piVar5,&puStackY_54);
        FUN_004095b4(puStackY_54,&puStackY_50);
        iVar4 = FUN_00404b4c(puStackY_50);
        if (iVar4 < 1) {
          *in_FS_OFFSET = iVar6;
          FUN_004095b4(puStack_c,&uStackY_64,puVar13);
          FUN_00451ab8(*(undefined4 *)(iStack_8 + 0x740),uStackY_64);
        }
        else {
          UVar12 = 0x30;
          pCVar11 = &DAT_008012b0;
          puStackY_4c = &DAT_008013b0;
          puStackY_50 = &DAT_008013bc;
          puStackY_54 = (undefined *)0x8011ba;
          piVar3 = (int *)FUN_004bff80(piVar3,"sameWlxh");
          puStackY_54 = (undefined *)0x8011c2;
          (**(code **)(*piVar3 + 0x60))(piVar3,&uStackY_60);
          puStackY_54 = (undefined *)0x8011cd;
          FUN_004095b4(uStackY_60,&puStackY_5c);
          puStackY_54 = puStackY_5c;
          puStackY_58 = &DAT_008013b0;
          puStackY_5c = &DAT_008013e8;
          uStackY_60 = 0x8011e7;
          FUN_00404c0c(&puStackY_58,7);
          pCVar9 = (LPCSTR)FUN_00404d44(puStackY_58);
          pHVar2 = (HWND)FUN_00458330(iStack_8);
          puStackY_4c = (undefined *)0x8011fe;
          MessageBoxA(pHVar2,pCVar9,pCVar11,UVar12);
          *in_FS_OFFSET = iVar6;
        }
      }
    }
  }
  puVar13 = puStack_24;
  *in_FS_OFFSET = (int)puStack_2c;
  puStack_24 = &LAB_008012a8;
  puStack_28 = (undefined1 *)0x801273;
  FUN_004048b8(&uStackY_64,7,puVar13);
  puStack_28 = (undefined1 *)0x80127b;
  FUN_00404fb0(&stack0xffffffb8);
  puStack_28 = (undefined1 *)0x801283;
  FUN_00405b6c(&stack0xffffffbc);
  puStack_28 = (undefined1 *)0x80128b;
  FUN_00404894(&stack0xffffffcc);
  puStack_28 = (undefined1 *)0x801293;
  FUN_00404894(&stack0xffffffd0);
  puStack_28 = (undefined1 *)0x8012a0;
  FUN_004048b8(&puStack_2c,9);
  return;
}

