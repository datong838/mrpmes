
/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void BitBtn3Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int *piVar3;
  int iVar4;
  undefined4 unaff_ESI;
  undefined4 unaff_EDI;
  int *in_FS_OFFSET;
  undefined **ppuVar5;
  int iStack_3c;
  undefined *puStack_38;
  undefined *puStack_34;
  undefined1 *puStack_30;
  undefined *puStack_2c;
  undefined *puStack_28;
  int iStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined1 auStack_c [4];
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  iVar4 = 6;
  do {
    uStack_8 = 0;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  puStack_20 = &UNK_00a1b196;
  iStack_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_24;
  if (*(char *)(param_1 + 0x3d9) == '\0') {
    puStack_28 = &UNK_00a1b1e8;
    puStack_2c = auStack_c;
    puStack_30 = &stack0xfffffff0;
    puStack_34 = &UNK_00a1b093;
    cVar2 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,param_1 + 0x3d4);
    if (cVar2 != '\0') {
      puStack_34 = &UNK_00a1b0a9;
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x348),uStack_8);
      puStack_34 = &UNK_00a1b0b7;
      piVar3 = (int *)FUN_004ee5e0(PTR_PTR_004ed128,1,0);
      puStack_38 = &UNK_00a1b154;
      iStack_3c = *in_FS_OFFSET;
      *in_FS_OFFSET = (int)&iStack_3c;
      puStack_34 = &stack0xfffffffc;
      FUN_004096bc(*(undefined4 *)(param_1 + 0x3d4),&stack0xffffffe8);
      FUN_00404b98(&stack0xffffffec," select dh  from pubkhxx  where khdm=",unaff_EDI);
      ppuVar5 = &puStack_28;
      FUN_00405134(&puStack_2c,unaff_ESI);
      FUN_0093da20(*(undefined4 *)PTR_DAT_00a7df00,puStack_2c,1,ppuVar5);
      FUN_004efe48(piVar3,&puStack_28);
      iVar4 = (**(code **)(*piVar3 + 0x14c))();
      if (0 < iVar4) {
        piVar3 = (int *)FUN_004bff80(piVar3,&UNK_00a1b224);
        (**(code **)(*piVar3 + 0x60))(piVar3,&puStack_34);
        FUN_004095b4(puStack_34,&puStack_30);
        FUN_00451ab8(*(undefined4 *)(param_1 + 0x374),puStack_30);
      }
      *in_FS_OFFSET = iStack_3c;
    }
  }
  else {
    puStack_28 = (undefined *)0x0;
    puStack_2c = &UNK_00a1b06c;
    puStack_1c = &stack0xfffffffc;
    FUN_0044ab1c(&UNK_00a1b1b0,0,_UNK_00a1b1a4);
  }
  puVar1 = puStack_28;
  *in_FS_OFFSET = (int)puStack_30;
  puStack_28 = &UNK_00a1b19d;
  puStack_2c = &UNK_00a1b178;
  FUN_004048b8(&puStack_34,2,puVar1);
  puStack_2c = &UNK_00a1b180;
  FUN_00404fb0(&puStack_2c);
  puStack_2c = &UNK_00a1b188;
  FUN_00405b6c(&puStack_28);
  puStack_2c = &UNK_00a1b195;
  FUN_004048b8(&stack0xffffffe8,5);
  return;
}

